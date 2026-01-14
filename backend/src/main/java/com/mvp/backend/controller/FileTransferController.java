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
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Path("/api/file-transfer")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FileTransferController {
    
    private static final Logger LOG = LoggerFactory.getLogger(FileTransferController.class);
    private static final String UPLOAD_DIR = "uploads";
    
    @Inject
    FileCompressionService compressionService;
    
    // Inicializa o diretório de uploads
    public FileTransferController() {
        try {
            Files.createDirectories(Paths.get(UPLOAD_DIR));
        } catch (IOException e) {
            LOG.error("Erro ao criar diretório de uploads", e);
        }
    }
    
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
            
            // 4. Salvar arquivo em disco
            String fileId = UUID.randomUUID().toString();
            String originalFileName = request.getFileName();
            String extension = "";
            int dotIndex = originalFileName.lastIndexOf('.');
            if (dotIndex > 0) {
                extension = originalFileName.substring(dotIndex);
            }
            String savedFileName = fileId + extension;
            java.nio.file.Path filePath = Paths.get(UPLOAD_DIR, savedFileName);
            
            try {
                Files.write(filePath, fileData);
                LOG.info("Arquivo salvo em: {}", filePath.toAbsolutePath());
            } catch (IOException e) {
                LOG.error("Erro ao salvar arquivo", e);
                return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                        .entity(new FileTransferResponse(false, "Erro ao salvar arquivo: " + e.getMessage()))
                        .build();
            }
            
            LOG.info("Arquivo processado - ID: {}, Original: {} bytes, Comprimido: {} bytes",
                    fileId, processed.originalSize, processed.compressedSize);
            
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
    
    @GET
    @Path("/files")
    public Response listFiles() {
        try {
            File uploadDir = new File(UPLOAD_DIR);
            if (!uploadDir.exists() || !uploadDir.isDirectory()) {
                return Response.ok(Collections.emptyList()).build();
            }
            
            File[] files = uploadDir.listFiles();
            if (files == null) {
                return Response.ok(Collections.emptyList()).build();
            }
            
            List<Map<String, Object>> fileList = Arrays.stream(files)
                    .filter(File::isFile)
                    .map(file -> {
                        Map<String, Object> fileInfo = new HashMap<>();
                        String fileName = file.getName();
                        int dotIndex = fileName.lastIndexOf('.');
                        String id = dotIndex > 0 ? fileName.substring(0, dotIndex) : fileName;
                        String extension = dotIndex > 0 ? fileName.substring(dotIndex) : "";
                        
                        fileInfo.put("id", id);
                        fileInfo.put("fileName", fileName);
                        fileInfo.put("extension", extension);
                        fileInfo.put("size", file.length());
                        fileInfo.put("lastModified", file.lastModified());
                        return fileInfo;
                    })
                    .collect(Collectors.toList());
            
            LOG.info("Listando {} arquivos", fileList.size());
            return Response.ok(fileList).build();
            
        } catch (Exception e) {
            LOG.error("Erro ao listar arquivos", e);
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\":\"" + e.getMessage() + "\"}")
                    .build();
        }
    }
    
    @GET
    @Path("/files/{id}")
    @Produces(MediaType.APPLICATION_OCTET_STREAM)
    public Response getFile(@PathParam("id") String id) {
        try {
            File uploadDir = new File(UPLOAD_DIR);
            if (!uploadDir.exists()) {
                return Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"error\":\"Arquivo não encontrado\"}")
                        .type(MediaType.APPLICATION_JSON)
                        .build();
            }
            
            // Procurar arquivo pelo ID (UUID) com qualquer extensão
            File[] matchingFiles = uploadDir.listFiles((dir, name) -> name.startsWith(id + ".") || name.equals(id));
            
            if (matchingFiles == null || matchingFiles.length == 0) {
                return Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"error\":\"Arquivo não encontrado\"}")
                        .type(MediaType.APPLICATION_JSON)
                        .build();
            }
            
            File file = matchingFiles[0];
            byte[] fileContent = Files.readAllBytes(file.toPath());
            
            // Determinar content type
            String contentType = "application/octet-stream";
            String fileName = file.getName().toLowerCase();
            if (fileName.endsWith(".pdf")) {
                contentType = "application/pdf";
            } else if (fileName.endsWith(".png")) {
                contentType = "image/png";
            } else if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
                contentType = "image/jpeg";
            } else if (fileName.endsWith(".txt")) {
                contentType = "text/plain";
            }
            
            LOG.info("Retornando arquivo: {} ({} bytes)", file.getName(), fileContent.length);
            
            return Response.ok(fileContent)
                    .type(contentType)
                    .header("Content-Disposition", "inline; filename=\"" + file.getName() + "\"")
                    .build();
                    
        } catch (IOException e) {
            LOG.error("Erro ao ler arquivo", e);
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\":\"Erro ao ler arquivo\"}")
                    .type(MediaType.APPLICATION_JSON)
                    .build();
        }
    }
}
