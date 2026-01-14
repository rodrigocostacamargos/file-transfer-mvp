import { Component, OnInit } from '@angular/core';
import { FileTransferService, FileTransferResponse, FileInfo } from './file-transfer.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-file-transfer',
  template: `
    <div class="mvp-container">
      <h2>MVP - Transferência de Arquivos</h2>
      
      <!-- Sistema de Abas -->
      <div class="tabs">
        <button class="tab-button" [class.active]="activeTab === 'upload'" (click)="activeTab = 'upload'">
          📤 Envio
        </button>
        <button class="tab-button" [class.active]="activeTab === 'viewer'" (click)="switchToViewer()">
          📄 Visualizador
        </button>
      </div>
      
      <!-- Conteúdo da Aba de Upload -->
      <div class="tab-content" *ngIf="activeTab === 'upload'">
        <div class="upload-section">
          <h3>Enviar Arquivo</h3>
          <input type="file" (change)="onFileSelected($event)" #fileInput style="display: none" />
          <button (click)="fileInput.click()" [disabled]="isUploading">
            Selecionar Arquivo
          </button>
          
          <div *ngIf="selectedFile" class="selected-file">
            <p>📁 <strong>{{selectedFile.name}}</strong> ({{formatFileSize(selectedFile.size)}})</p>
            
            <div class="checkbox-group">
              <label>
                <input type="checkbox" [(ngModel)]="compressFile" [disabled]="isUploading" />
                Comprimir arquivo
              </label>
            </div>
            
            <div class="button-group">
              <button (click)="uploadFile()" [disabled]="isUploading" class="primary">
                {{isUploading ? 'Enviando...' : 'Enviar Arquivo'}}
              </button>
              <button (click)="clearSelection()" [disabled]="isUploading" class="secondary">
                Limpar
              </button>
            </div>
          </div>
        </div>
        
        <div class="results-section" *ngIf="lastResponse">
          <h3>Resultado do Envio</h3>
          
          <div *ngIf="lastResponse.success" class="success-message">
            ✅ {{lastResponse.message}}
          </div>
          
          <div *ngIf="!lastResponse.success" class="error-message">
            ❌ {{lastResponse.message}}
          </div>
          
          <div class="details" *ngIf="lastResponse.success">
            <table>
              <tr>
                <td>ID do Arquivo:</td>
                <td><code>{{lastResponse.fileId}}</code></td>
              </tr>
              <tr>
                <td>Tamanho Original:</td>
                <td>{{formatFileSize(lastResponse.originalSize || 0)}}</td>
              </tr>
              <tr>
                <td>Tamanho Comprimido:</td>
                <td>{{formatFileSize(lastResponse.compressedSize || 0)}}</td>
              </tr>
              <tr>
                <td>Taxa de Compressão:</td>
                <td>{{(lastResponse.compressionRatio || 1) * 100 | number:'1.1-2'}}%</td>
              </tr>
              <tr>
                <td>Algoritmo Usado:</td>
                <td>{{lastResponse.algorithmUsed}}</td>
              </tr>
              <tr>
                <td>Tempo de Processamento:</td>
                <td>{{lastResponse.processingTimeMs}} ms</td>
              </tr>
            </table>
            
            <button (click)="viewUploadedFile()" class="view-btn" *ngIf="lastResponse.fileId">
              👁️ Visualizar Arquivo
            </button>
          </div>
        </div>
      </div>
      
      <!-- Conteúdo da Aba de Visualização -->
      <div class="tab-content" *ngIf="activeTab === 'viewer'">
        <div class="viewer-section">
          <div class="file-list-panel">
            <h3>📂 Arquivos Enviados</h3>
            <button (click)="loadFiles()" class="refresh-btn">🔄 Atualizar Lista</button>
            
            <div *ngIf="isLoadingFiles" class="loading">Carregando...</div>
            
            <div *ngIf="!isLoadingFiles && files.length === 0" class="empty-message">
              Nenhum arquivo encontrado.
            </div>
            
            <ul class="file-list" *ngIf="files.length > 0">
              <li *ngFor="let file of files" 
                  [class.selected]="selectedFileId === file.id"
                  [class.pdf]="file.extension === '.pdf'"
                  (click)="selectFile(file)">
                <span class="file-icon">{{getFileIcon(file.extension)}}</span>
                <div class="file-info">
                  <span class="file-name">{{file.fileName}}</span>
                  <span class="file-size">{{formatFileSize(file.size)}}</span>
                </div>
              </li>
            </ul>
          </div>
          
          <div class="preview-panel">
            <h3>👁️ Visualização</h3>
            
            <div *ngIf="!selectedFileId" class="no-preview">
              Selecione um arquivo para visualizar
            </div>
            
            <div *ngIf="selectedFileId && selectedFileExtension === '.pdf'" class="pdf-viewer">
              <iframe [src]="pdfUrl" type="application/pdf"></iframe>
            </div>
            
            <div *ngIf="selectedFileId && isImageFile(selectedFileExtension)" class="image-viewer">
              <img [src]="pdfUrl" alt="Imagem" />
            </div>
            
            <div *ngIf="selectedFileId && !isPdfFile(selectedFileExtension) && !isImageFile(selectedFileExtension)" class="other-file">
              <p>Este tipo de arquivo não pode ser visualizado diretamente.</p>
              <a [href]="getDownloadUrl()" target="_blank" class="download-link">📥 Baixar Arquivo</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mvp-container {
      max-width: 1200px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }
    
    h2 {
      text-align: center;
      color: #333;
      margin-bottom: 20px;
    }
    
    /* Sistema de Abas */
    .tabs {
      display: flex;
      border-bottom: 2px solid #ddd;
      margin-bottom: 20px;
    }
    
    .tab-button {
      padding: 12px 24px;
      border: none;
      background: #f5f5f5;
      cursor: pointer;
      font-size: 16px;
      transition: all 0.3s;
      border-radius: 8px 8px 0 0;
      margin-right: 4px;
    }
    
    .tab-button:hover {
      background: #e0e0e0;
    }
    
    .tab-button.active {
      background: #007bff;
      color: white;
    }
    
    .tab-content {
      padding: 20px;
      border: 1px solid #ddd;
      border-top: none;
      border-radius: 0 0 8px 8px;
      min-height: 400px;
    }
    
    /* Upload Section */
    .upload-section, .results-section {
      margin: 20px 0;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      background: #fafafa;
    }
    
    .selected-file {
      margin-top: 15px;
      padding: 15px;
      background: #e8f4fd;
      border-radius: 5px;
    }
    
    .checkbox-group {
      margin: 10px 0;
    }
    
    .button-group {
      margin-top: 15px;
    }
    
    button {
      margin: 5px;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
    }
    
    button:disabled {
      background-color: #ccc;
      cursor: not-allowed;
    }
    
    button:hover:not(:disabled) {
      background-color: #0056b3;
    }
    
    button.secondary {
      background-color: #6c757d;
    }
    
    button.secondary:hover:not(:disabled) {
      background-color: #545b62;
    }
    
    .view-btn {
      background-color: #28a745;
      margin-top: 10px;
    }
    
    .view-btn:hover {
      background-color: #218838;
    }
    
    .refresh-btn {
      padding: 8px 16px;
      font-size: 13px;
    }
    
    .success-message {
      color: green;
      font-weight: bold;
      margin: 10px 0;
      padding: 10px;
      background: #d4edda;
      border-radius: 4px;
    }
    
    .error-message {
      color: red;
      font-weight: bold;
      margin: 10px 0;
      padding: 10px;
      background: #f8d7da;
      border-radius: 4px;
    }
    
    .details table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    
    .details td {
      padding: 8px;
      border-bottom: 1px solid #eee;
    }
    
    .details td:first-child {
      font-weight: bold;
      width: 40%;
    }
    
    /* Viewer Section */
    .viewer-section {
      display: flex;
      gap: 20px;
      height: 600px;
    }
    
    .file-list-panel {
      width: 300px;
      flex-shrink: 0;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 15px;
      background: #fafafa;
      overflow-y: auto;
    }
    
    .preview-panel {
      flex: 1;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 15px;
      background: #fff;
      display: flex;
      flex-direction: column;
    }
    
    .file-list {
      list-style: none;
      padding: 0;
      margin: 10px 0;
    }
    
    .file-list li {
      display: flex;
      align-items: center;
      padding: 10px;
      margin: 5px 0;
      background: #fff;
      border: 1px solid #ddd;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .file-list li:hover {
      background: #e8f4fd;
      border-color: #007bff;
    }
    
    .file-list li.selected {
      background: #007bff;
      color: white;
      border-color: #007bff;
    }
    
    .file-list li.pdf {
      border-left: 4px solid #dc3545;
    }
    
    .file-icon {
      font-size: 24px;
      margin-right: 10px;
    }
    
    .file-info {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    
    .file-name {
      font-size: 12px;
      word-break: break-all;
    }
    
    .file-size {
      font-size: 11px;
      color: #666;
    }
    
    .file-list li.selected .file-size {
      color: #ccc;
    }
    
    .loading, .empty-message, .no-preview {
      text-align: center;
      padding: 40px;
      color: #666;
    }
    
    .pdf-viewer {
      flex: 1;
      display: flex;
    }
    
    .pdf-viewer iframe {
      width: 100%;
      height: 100%;
      border: none;
      border-radius: 4px;
    }
    
    .image-viewer {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: auto;
    }
    
    .image-viewer img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
    
    .other-file {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    
    .download-link {
      display: inline-block;
      margin-top: 15px;
      padding: 10px 20px;
      background: #28a745;
      color: white;
      text-decoration: none;
      border-radius: 4px;
    }
    
    .download-link:hover {
      background: #218838;
    }
    
    code {
      background: #f5f5f5;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: monospace;
      font-size: 12px;
    }
  `]
})
export class FileTransferComponent implements OnInit {
  activeTab: 'upload' | 'viewer' = 'upload';
  
  // Upload state
  selectedFile: File | null = null;
  compressFile: boolean = true;
  isUploading: boolean = false;
  lastResponse: FileTransferResponse | null = null;
  
  // Viewer state
  files: FileInfo[] = [];
  isLoadingFiles: boolean = false;
  selectedFileId: string | null = null;
  selectedFileExtension: string = '';
  pdfUrl: SafeResourceUrl | null = null;
  
  constructor(
    private fileTransferService: FileTransferService,
    private sanitizer: DomSanitizer
  ) {}
  
  ngOnInit(): void {}
  
  // ===== UPLOAD METHODS =====
  
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      console.log('Arquivo selecionado:', file.name, file.size, 'bytes');
    }
  }
  
  uploadFile(): void {
    if (!this.selectedFile) return;
    
    this.isUploading = true;
    this.lastResponse = null;
    
    console.log('Iniciando upload...');
    
    this.fileTransferService.sendFile(this.selectedFile, this.compressFile)
      .subscribe({
        next: (response) => {
          this.lastResponse = response;
          console.log('Resposta do servidor:', response);
        },
        error: (error) => {
          console.error('Erro no upload:', error);
          this.lastResponse = {
            success: false,
            message: error.message || 'Erro desconhecido no upload'
          };
        },
        complete: () => {
          this.isUploading = false;
        }
      });
  }
  
  clearSelection(): void {
    this.selectedFile = null;
    this.lastResponse = null;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }
  
  viewUploadedFile(): void {
    if (this.lastResponse?.fileId) {
      this.activeTab = 'viewer';
      this.loadFiles();
      setTimeout(() => {
        const file = this.files.find(f => f.id === this.lastResponse?.fileId);
        if (file) {
          this.selectFile(file);
        }
      }, 500);
    }
  }
  
  // ===== VIEWER METHODS =====
  
  switchToViewer(): void {
    this.activeTab = 'viewer';
    this.loadFiles();
  }
  
  loadFiles(): void {
    this.isLoadingFiles = true;
    this.fileTransferService.listFiles().subscribe({
      next: (files) => {
        this.files = files.sort((a, b) => b.lastModified - a.lastModified);
        this.isLoadingFiles = false;
      },
      error: (error) => {
        console.error('Erro ao carregar arquivos:', error);
        this.isLoadingFiles = false;
      }
    });
  }
  
  selectFile(file: FileInfo): void {
    this.selectedFileId = file.id;
    this.selectedFileExtension = file.extension.toLowerCase();
    const url = this.fileTransferService.getFileUrl(file.id);
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
  
  getFileIcon(extension: string): string {
    const ext = extension.toLowerCase();
    if (ext === '.pdf') return '📕';
    if (['.png', '.jpg', '.jpeg', '.gif', '.bmp'].includes(ext)) return '🖼️';
    if (['.doc', '.docx'].includes(ext)) return '📘';
    if (['.xls', '.xlsx'].includes(ext)) return '📗';
    if (['.txt'].includes(ext)) return '📄';
    if (['.zip', '.rar', '.7z'].includes(ext)) return '📦';
    return '📁';
  }
  
  isPdfFile(extension: string): boolean {
    return extension.toLowerCase() === '.pdf';
  }
  
  isImageFile(extension: string): boolean {
    return ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'].includes(extension.toLowerCase());
  }
  
  getDownloadUrl(): string {
    return this.selectedFileId ? this.fileTransferService.getFileUrl(this.selectedFileId) : '';
  }
  
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
