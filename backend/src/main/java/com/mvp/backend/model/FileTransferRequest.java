package com.mvp.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class FileTransferRequest {
    
    @JsonProperty("fileName")
    private String fileName;
    
    @JsonProperty("fileType")
    private String fileType; // "image/jpeg", "application/pdf", etc
    
    @JsonProperty("base64Data")
    private String base64Data;
    
    @JsonProperty("compress")
    private boolean compress = true;
    
    @JsonProperty("calculateChecksum")
    private boolean calculateChecksum = true;
    
    // Getters and Setters
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    
    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }
    
    public String getBase64Data() { return base64Data; }
    public void setBase64Data(String base64Data) { this.base64Data = base64Data; }
    
    public boolean isCompress() { return compress; }
    public void setCompress(boolean compress) { this.compress = compress; }
    
    public boolean isCalculateChecksum() { return calculateChecksum; }
    public void setCalculateChecksum(boolean calculateChecksum) { 
        this.calculateChecksum = calculateChecksum; 
    }
}