package com.mvp.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class FileTransferResponse {
    
    @JsonProperty("success")
    private boolean success;
    
    @JsonProperty("message")
    private String message;
    
    @JsonProperty("originalSize")
    private long originalSize;
    
    @JsonProperty("compressedSize")
    private Long compressedSize;
    
    @JsonProperty("compressionRatio")
    private Double compressionRatio;
    
    @JsonProperty("checksumOriginal")
    private String checksumOriginal;
    
    @JsonProperty("checksumCompressed")
    private String checksumCompressed;
    
    @JsonProperty("processingTimeMs")
    private long processingTimeMs;
    
    @JsonProperty("algorithmUsed")
    private String algorithmUsed;
    
    @JsonProperty("fileId")
    private String fileId; // Para referência futura
    
    // Construtores
    public FileTransferResponse() {}
    
    public FileTransferResponse(boolean success, String message) {
        this.success = success;
        this.message = message;
    }
    
    // Getters and Setters
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public long getOriginalSize() { return originalSize; }
    public void setOriginalSize(long originalSize) { this.originalSize = originalSize; }
    
    public Long getCompressedSize() { return compressedSize; }
    public void setCompressedSize(Long compressedSize) { this.compressedSize = compressedSize; }
    
    public Double getCompressionRatio() { return compressionRatio; }
    public void setCompressionRatio(Double compressionRatio) { this.compressionRatio = compressionRatio; }
    
    public String getChecksumOriginal() { return checksumOriginal; }
    public void setChecksumOriginal(String checksumOriginal) { this.checksumOriginal = checksumOriginal; }
    
    public String getChecksumCompressed() { return checksumCompressed; }
    public void setChecksumCompressed(String checksumCompressed) { this.checksumCompressed = checksumCompressed; }
    
    public long getProcessingTimeMs() { return processingTimeMs; }
    public void setProcessingTimeMs(long processingTimeMs) { this.processingTimeMs = processingTimeMs; }
    
    public String getAlgorithmUsed() { return algorithmUsed; }
    public void setAlgorithmUsed(String algorithmUsed) { this.algorithmUsed = algorithmUsed; }
    
    public String getFileId() { return fileId; }
    public void setFileId(String fileId) { this.fileId = fileId; }
}