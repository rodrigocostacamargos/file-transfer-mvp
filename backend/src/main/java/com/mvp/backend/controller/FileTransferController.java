package com.mvp.backend.controller;

import com.mvp.backend.model.FileTransferRequest;
import com.mvp.backend.model.FileTransferResponse;
import com.mvp.backend.service.FileCompressionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.Base64;
import java.util.UUID;

@Path("/api/file-transfer")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FileTransferController {
    
    private static final Logger LOG = LoggerFactory.getLogger(FileTransferController.class);
    
    @Inject
    FileCompressionService compressionService;
    
    @POST
    @Path("/send")
    public Response sendFile(FileTransferRequest request) {
        long startTime = System.currentTimeMillis();
        
        try {
            LOG.info("Recebendo arquivo: {} (tipo: {}, compress: {})", 
                    request.getFileName(), request.getFileType(), request.isCompress());
            
            // 1. Validar request
            if (request.getBase64Data() == null || request.getBase64Data().isEmpty()) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(new FileTransferResponse(false, "Dados Base64 vazios"))
                        .build();
            }
            
            // 2. Decodificar Base64
            byte[] fileData;
            try {
                fileData = Base64.getDecoder().decode(request.getBase64Data());
            } catch (IllegalArgumentException e) {
                LOG.error("Base64 inválido recebido", e);
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(new FileTransferResponse(false, "Formato Base64 inválido"))
                        .build();
            }
            
            LOG.info("Arquivo decodificado: {} bytes", fileData.length);
            
            // 3. Processar (comprimir se necessário)
            FileCompressionService.ProcessedFile processed;
            try {
                processed = compressionService.processFile(
                    fileData, 
                    request.getFileType(), 
                    request.isCompress()
                );
            } catch (Exception e) {
                LOG.error("Erro ao processar arquivo", e);
                return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                        .entity(new FileTransferResponse(false, "Erro na compressão: " + e.getMessage()))
                        .build();
            }
            
            // 4. Simular armazenamento (em MVP, só logamos)
            String fileId = UUID.randomUUID().toString();
            LOG.info("Arquivo processado - ID: {}, Original: {} bytes, Comprimido: {} bytes, Ratio: {:.2f}",
                    fileId, processed.originalSize, processed.compressedSize, processed.compressionRatio);
            
            // 5. Preparar resposta
            FileTransferResponse response = new FileTransferResponse();
            response.setSuccess(true);
            response.setMessage("Arquivo recebido e processado com sucesso");
            response.setFileId(fileId);
            response.setOriginalSize(processed.originalSize);
            response.setCompressedSize(processed.compressedSize);
            response.setCompressionRatio(processed.compressionRatio);
            response.setChecksumOriginal(processed.checksumOriginal);
            response.setChecksumCompressed(processed.checksumCompressed);
            response.setAlgorithmUsed(processed.algorithmUsed);
            response.setProcessingTimeMs(processed.processingTimeMs);
            
            long totalTime = System.currentTimeMillis() - startTime;
            LOG.info("Processamento completo em {} ms. Redução: {}%", 
                    totalTime, (1 - processed.compressionRatio) * 100);
            
            return Response.ok(response)
                    .header("checksum-original", processed.checksumOriginal)
                    .header("checksum-compressed", processed.checksumCompressed)
                    .header("file-size", processed.compressedSize)
                    .build();
            
        } catch (Exception e) {
            LOG.error("Erro inesperado no processamento", e);
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(new FileTransferResponse(false, "Erro interno: " + e.getMessage()))
                    .build();
        }
    }
    
    @POST
    @Path("/verify")
    public Response verifyFile(@QueryParam("checksum") String checksum,
                               @QueryParam("size") long size) {
        
        LOG.info("Verificando arquivo - Checksum: {}, Size: {}", 
                checksum != null ? checksum.substring(0, Math.min(16, checksum.length())) : "null", 
                size);
        
        FileTransferResponse response = new FileTransferResponse();
        
        // Simulação simples de verificação
        if (checksum == null || checksum.isEmpty()) {
            response.setSuccess(false);
            response.setMessage("Checksum não fornecido");
            return Response.status(Response.Status.BAD_REQUEST).entity(response).build();
        }
        
        if (size <= 0) {
            response.setSuccess(false);
            response.setMessage("Tamanho inválido");
            return Response.status(Response.Status.BAD_REQUEST).entity(response).build();
        }
        
        // Em um caso real, verificaria no banco de dados
        response.setSuccess(true);
        response.setMessage("Arquivo verificado com sucesso (simulação)");
        response.setChecksumOriginal(checksum);
        
        return Response.ok(response).build();
    }
    
    @GET
    @Path("/health")
    public Response healthCheck() {
        return Response.ok("File Transfer MVP está funcionando").build();
    }
    
    @GET
    @Path("/stats")
    public Response getStats() {
        // Retornar estatísticas de exemplo
        String stats = "{\"status\":\"MVP\",\"compressionEnabled\":true,\"maxFileSize\":\"50MB\"}";
        return Response.ok(stats).type(MediaType.APPLICATION_JSON).build();
    }
}
