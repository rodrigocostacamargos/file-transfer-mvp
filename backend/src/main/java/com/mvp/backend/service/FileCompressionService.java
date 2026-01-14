package com.mvp.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import jakarta.enterprise.context.ApplicationScoped;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.zip.GZIPOutputStream;
import java.util.zip.Deflater;
import java.util.zip.DeflaterOutputStream;

@ApplicationScoped
public class FileCompressionService {
    
    private static final Logger LOG = LoggerFactory.getLogger(FileCompressionService.class);
    
    // Tipos de arquivo que geralmente não se beneficiam de compressão adicional
    private static final String[] TIPOS_JA_COMPRIMIDOS = {
        "image/jpeg", "image/jpg", "image/png", 
        "application/pdf", "application/zip", 
        "application/gzip", "video/mp4"
    };
    
    /**
     * Processa arquivo com compressão inteligente
     */
    public ProcessedFile processFile(byte[] fileData, String fileType, boolean compress) 
            throws IOException {
        
        long startTime = System.currentTimeMillis();
        ProcessedFile result = new ProcessedFile();
        
        // 1. Calcular checksum do original
        result.checksumOriginal = calculateSHA256(fileData);
        result.originalSize = fileData.length;
        
        // 2. Decidir se comprime
        boolean shouldCompress = compress && shouldCompressFile(fileData, fileType);
        
        if (shouldCompress) {
            // 3. Comprimir
            byte[] compressedData = compressWithGZIP(fileData);
            result.compressedData = compressedData;
            result.compressedSize = compressedData.length;
            result.algorithmUsed = "GZIP";
            
            // 4. Calcular checksum do comprimido
            result.checksumCompressed = calculateSHA256(compressedData);
            
            // 5. Verificar se a compressão foi efetiva (>10% redução)
            double compressionRatio = (double) compressedData.length / fileData.length;
            result.compressionRatio = compressionRatio;
            
            if (compressionRatio > 0.9) { // Menos de 10% redução
                LOG.warn("Compressão ineficaz (apenas {:.1f}% redução). Mantendo original.", 
                        (1 - compressionRatio) * 100);
                result.compressedData = fileData;
                result.compressedSize = fileData.length;
                result.checksumCompressed = result.checksumOriginal;
                result.algorithmUsed = "NONE";
                result.compressionRatio = 1.0;
            }
            
        } else {
            // Sem compressão
            result.compressedData = fileData;
            result.compressedSize = fileData.length;
            result.checksumCompressed = result.checksumOriginal;
            result.algorithmUsed = "NONE";
            result.compressionRatio = 1.0;
        }
        
        // 6. Converter para Base64
        result.base64Data = Base64.getEncoder().encodeToString(result.compressedData);
        
        result.processingTimeMs = System.currentTimeMillis() - startTime;
        
        LOG.info("Processamento concluído: {} -> {} bytes ({}), checksum: {}",
                fileData.length, result.compressedSize, result.algorithmUsed,
                result.checksumOriginal.substring(0, 12));
        
        return result;
    }
    
    /**
     * Verifica se vale a pena comprimir o arquivo
     */
    private boolean shouldCompressFile(byte[] fileData, String fileType) {
        // 1. Verificar tamanho mínimo (10KB)
        if (fileData.length < 10240) {
            LOG.debug("Arquivo muito pequeno para compressão: {} bytes", fileData.length);
            return false;
        }
        
        // 2. Verificar tipo de arquivo
        if (fileType != null && !fileType.isEmpty()) {
            String mimeLower = fileType.toLowerCase();
            for (String tipo : TIPOS_JA_COMPRIMIDOS) {
                if (mimeLower.contains(tipo)) {
                    LOG.debug("Tipo de arquivo {} não recomendado para compressão adicional", fileType);
                    return false;
                }
            }
        }
        
        // 3. Verificar se parece ser texto (beneficia mais da compressão)
        // Heurística simples: contar bytes não-ASCII
        int nonAsciiCount = 0;
        for (byte b : fileData) {
            if ((b & 0xFF) > 127) {
                nonAsciiCount++;
            }
        }
        double nonAsciiRatio = (double) nonAsciiCount / fileData.length;
        
        // Se mais de 30% são não-ASCII, provavelmente é binário
        if (nonAsciiRatio > 0.3) {
            LOG.debug("Arquivo parece ser binário ({}% não-ASCII)", nonAsciiRatio * 100);
            return true; // Binários podem se beneficiar de GZIP
        }
        
        return true;
    }
    
    /**
     * Compressão GZIP
     */
    private byte[] compressWithGZIP(byte[] data) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (GZIPOutputStream gzip = new GZIPOutputStream(baos)) {
            gzip.write(data);
            gzip.finish(); // Importante para calcular CRC-32
        }
        return baos.toByteArray();
    }
    
    /**
     * Compressão DEFLATE (alternativa)
     */
    private byte[] compressWithDeflate(byte[] data) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (DeflaterOutputStream deflate = new DeflaterOutputStream(baos, 
                new Deflater(Deflater.BEST_SPEED, true))) {
            deflate.write(data);
        }
        return baos.toByteArray();
    }
    
    /**
     * Calcula SHA-256
     */
    public String calculateSHA256(byte[] data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data);
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            LOG.error("SHA-256 não disponível", e);
            // Fallback simples usando hashCode
            return "hc-" + Integer.toHexString(java.util.Arrays.hashCode(data));
        }
    }
    
    /**
     * Classe interna para resultado do processamento
     */
    public static class ProcessedFile {
        public String base64Data;
        public long originalSize;
        public long compressedSize;
        public String checksumOriginal;
        public String checksumCompressed;
        public String algorithmUsed;
        public double compressionRatio;
        public byte[] compressedData;
        public long processingTimeMs;
    }
}
