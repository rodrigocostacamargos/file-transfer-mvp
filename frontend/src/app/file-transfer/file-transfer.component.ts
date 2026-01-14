import { Component } from '@angular/core';
import { FileTransferService, FileTransferResponse } from './file-transfer.service';

@Component({
  selector: 'app-file-transfer',
  template: `
    <div class="mvp-container">
      <h2>MVP - Teste de Transferência de Arquivos</h2>
      
      <div class="upload-section">
        <input type="file" (change)="onFileSelected($event)" #fileInput />
        <button (click)="fileInput.click()" [disabled]="isUploading">
          Selecionar Arquivo
        </button>
        
        <div *ngIf="selectedFile">
          <p>Arquivo selecionado: {{selectedFile.name}} ({{formatFileSize(selectedFile.size)}})</p>
          
          <div>
            <label>
              <input type="checkbox" [(ngModel)]="compressFile" [disabled]="isUploading" />
              Comprimir arquivo
            </label>
          </div>
          
          <button (click)="uploadFile()" [disabled]="isUploading">
            {{isUploading ? 'Enviando...' : 'Enviar Arquivo'}}
          </button>
          
          <button (click)="clearSelection()" [disabled]="isUploading">
            Limpar
          </button>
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
            <tr>
              <td>Checksum Original:</td>
              <td><code class="checksum">{{lastResponse.checksumOriginal?.substring(0, 32)}}...</code></td>
            </tr>
            <tr>
              <td>Checksum Comprimido:</td>
              <td><code class="checksum">{{lastResponse.checksumCompressed?.substring(0, 32)}}...</code></td>
            </tr>
          </table>
          
          <button (click)="verifyFile()" *ngIf="lastResponse.checksumOriginal">
            Verificar Integridade
          </button>
        </div>
      </div>
      
      <div class="verification-result" *ngIf="verificationResponse">
        <h4>Verificação de Integridade</h4>
        <div [class.success]="verificationResponse.success" [class.error]="!verificationResponse.success">
          {{verificationResponse.message}}
        </div>
      </div>
      
      <div class="stats-section">
        <h3>Estatísticas do Serviço</h3>
        <button (click)="checkHealth()">Verificar Saúde</button>
        <button (click)="getStats()">Obter Estatísticas</button>
        
        <div *ngIf="healthStatus">
          <p>Status: {{healthStatus}}</p>
        </div>
        
        <div *ngIf="serviceStats">
          <pre>{{serviceStats | json}}</pre>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mvp-container {
      max-width: 800px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }
    
    .upload-section, .results-section, .stats-section {
      margin: 20px 0;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
    }
    
    button {
      margin: 5px;
      padding: 8px 16px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    button:disabled {
      background-color: #ccc;
      cursor: not-allowed;
    }
    
    button:hover:not(:disabled) {
      background-color: #0056b3;
    }
    
    .success-message {
      color: green;
      font-weight: bold;
      margin: 10px 0;
    }
    
    .error-message {
      color: red;
      font-weight: bold;
      margin: 10px 0;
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
    
    .checksum {
      font-family: monospace;
      font-size: 12px;
      background-color: #f5f5f5;
      padding: 2px 4px;
      border-radius: 3px;
    }
    
    .verification-result .success {
      color: green;
    }
    
    .verification-result .error {
      color: red;
    }
    
    pre {
      background-color: #f5f5f5;
      padding: 10px;
      border-radius: 4px;
      overflow: auto;
    }
  `]
})
export class FileTransferComponent {
  selectedFile: File | null = null;
  compressFile: boolean = true;
  isUploading: boolean = false;
  
  lastResponse: FileTransferResponse | null = null;
  verificationResponse: FileTransferResponse | null = null;
  healthStatus: string = '';
  serviceStats: any = null;
  
  constructor(private fileTransferService: FileTransferService) {}
  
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
    this.verificationResponse = null;
    
    console.log('Iniciando upload...');
    
    this.fileTransferService.sendFile(this.selectedFile, this.compressFile)
      .subscribe({
        next: (response) => {
          this.lastResponse = response;
          console.log('Resposta do servidor:', response);
          
          // Log detalhado para análise
          if (response.success) {
            console.log(`✅ Upload bem-sucedido!
              Original: ${response.originalSize} bytes
              Comprimido: ${response.compressedSize} bytes
              Ratio: ${response.compressionRatio}
              Checksum: ${response.checksumOriginal?.substring(0, 16)}...
              Tempo: ${response.processingTimeMs}ms`);
          }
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
  
  verifyFile(): void {
    if (!this.lastResponse?.checksumOriginal || !this.lastResponse.originalSize) return;
    
    this.fileTransferService.verifyFile(
      this.lastResponse.checksumOriginal,
      this.lastResponse.originalSize
    ).subscribe({
      next: (response) => {
        this.verificationResponse = response;
        console.log('Verificação:', response);
      },
      error: (error) => {
        console.error('Erro na verificação:', error);
      }
    });
  }
  
  checkHealth(): void {
    this.fileTransferService.checkHealth().subscribe({
      next: (response) => {
        this.healthStatus = response;
        console.log('Health check:', response);
      },
      error: (error) => {
        this.healthStatus = 'Erro: ' + error.message;
      }
    });
  }
  
  getStats(): void {
    this.fileTransferService.getStats().subscribe({
      next: (stats) => {
        this.serviceStats = stats;
        console.log('Estatísticas:', stats);
      },
      error: (error) => {
        console.error('Erro ao obter estatísticas:', error);
      }
    });
  }
  
  clearSelection(): void {
    this.selectedFile = null;
    this.lastResponse = null;
    this.verificationResponse = null;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }
  
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}