import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { FileTransferComponent } from './file-transfer/file-transfer.component';
import { FileTransferService } from './file-transfer/file-transfer.service';

@NgModule({
  declarations: [
    AppComponent,
    FileTransferComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [FileTransferService],
  bootstrap: [AppComponent]
})
export class AppModule { }
