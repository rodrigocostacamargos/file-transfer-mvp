import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div style="padding: 20px;">
      <h1>📁 File Transfer MVP</h1>
      <p>Sistema de Transferência e Compressão de Arquivos</p>
      <hr>
      <app-file-transfer></app-file-transfer>
    </div>
  `,
  styles: [`
    h1 {
      color: #333;
      margin-bottom: 10px;
    }
    p {
      color: #666;
      margin-bottom: 20px;
    }
    hr {
      border: none;
      border-top: 1px solid #ddd;
      margin: 20px 0;
    }
  `]
})
export class AppComponent {
  title = 'File Transfer MVP';
}
