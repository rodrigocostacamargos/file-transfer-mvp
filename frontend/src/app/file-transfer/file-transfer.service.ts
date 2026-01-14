import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, timeout } from 'rxjs/operators';

export interface FileTransferRequest {
  fileName: string;
  fileType: string;
  base64Data: string;
  compress?: boolean;
  calculateChecksum?: boolean;
}

export interface FileTransferResponse {
  success: boolean;
  message: string;
  originalSize?: number;
  compressedSize?: number;
  compressionRatio?: number;
  checksumOriginal?: string;
  checksumCompressed?: string;
  processingTimeMs?: number;
  algorithmUsed?: string;
  fileId?: string;
}

export interface FileInfo {
  id: string;
  fileName: string;
  extension: string;
  size: number;
  lastModified: number;
}

@Injectable({
  providedIn: 'root'
})
export class FileTransferService {
  
  private baseUrl = 'http://localhost:8080/api/file-transfer'; // Ajuste para sua URL
  
  constructor(private http: HttpClient) { }
  
  /**
   * Envia arquivo para o backend
   */
  sendFile(file: File, compress: boolean = true): Observable<FileTransferResponse> {
    return new Observable(observer => {
      const reader = new FileReader();
      
      reader.onload = () => {
        const base64Data = (reader.result as string).split(',')[1]; // Remove data URL prefix
        
        const request: FileTransferRequest = {
          fileName: file.name,
          fileType: file.type,
          base64Data: base64Data,
          compress: compress,
          calculateChecksum: true
        };
        
        this.http.post<FileTransferResponse>(`${this.baseUrl}/send`, request, {
          headers: new HttpHeaders({
            'Content-Type': 'application/json'
          })
        })
        .pipe(
          // Timeout de 2 minutos para arquivos grandes
          timeout(120000),
          catchError(error => {
            console.error('Erro ao enviar arquivo:', error);
            return throwError(() => new Error(`Falha no envio: ${error.message}`));
          })
        )
        .subscribe({
          next: (response) => observer.next(response),
          error: (error) => observer.error(error),
          complete: () => observer.complete()
        });
      };
      
      reader.onerror = (error) => {
        observer.error(new Error('Falha ao ler arquivo'));
      };
      
      reader.readAsDataURL(file);
    });
  }
  
  /**
   * Verifica integridade de um arquivo enviado
   */
  verifyFile(checksum: string, size: number): Observable<FileTransferResponse> {
    const params = new HttpParams()
      .set('checksum', checksum)
      .set('size', size.toString());
    
    return this.http.post<FileTransferResponse>(`${this.baseUrl}/verify`, null, {
      params: params
    }).pipe(
      catchError(error => {
        console.error('Erro na verificação:', error);
        return throwError(() => new Error(`Falha na verificação: ${error.message}`));
      })
    );
  }
  
  /**
   * Verifica saúde do serviço
   */
  checkHealth(): Observable<string> {
    return this.http.get(`${this.baseUrl}/health`, { responseType: 'text' });
  }
  
  /**
   * Obtém estatísticas
   */
  getStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/stats`);
  }
  
  /**
   * Lista todos os arquivos enviados
   */
  listFiles(): Observable<FileInfo[]> {
    return this.http.get<FileInfo[]>(`${this.baseUrl}/files`).pipe(
      catchError(error => {
        console.error('Erro ao listar arquivos:', error);
        return throwError(() => new Error(`Falha ao listar arquivos: ${error.message}`));
      })
    );
  }
  
  /**
   * Retorna a URL para visualizar um arquivo
   */
  getFileUrl(fileId: string): string {
    return `${this.baseUrl}/files/${fileId}`;
  }
  
  /**
   * Utilitário para ler arquivo como Base64
   */
  async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }
}
