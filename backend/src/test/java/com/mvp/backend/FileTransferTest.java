package com.mvp.backend;

import io.quarkus.test.junit.QuarkusTest;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Base64;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.Matchers.*;

@QuarkusTest
public class FileTransferTest {
    
    @Test
    public void testHealthEndpoint() {
        given()
            .when().get("/api/file-transfer/health")
            .then()
                .statusCode(200)
                .body(is("File Transfer MVP está funcionando"));
    }
    
    @Test
    public void testSendSmallTextFile() throws IOException {
        // Criar um pequeno arquivo de texto
        String textContent = "Este é um arquivo de teste para o MVP.\n".repeat(100);
        String base64Data = Base64.getEncoder().encodeToString(textContent.getBytes());
        
        given()
            .contentType(ContentType.JSON)
            .body("{\"fileName\":\"teste.txt\",\"fileType\":\"text/plain\",\"base64Data\":\"" + base64Data + "\",\"compress\":true}")
            .when().post("/api/file-transfer/send")
            .then()
                .statusCode(200)
                .body("success", is(true))
                .body("compressionRatio", lessThan(1.0f)) // Deve ter comprimido
                .body("checksumOriginal", notNullValue());
    }
    
    @Test
    public void testSendWithoutCompression() throws IOException {
        String textContent = "Arquivo pequeno que não deve comprimir";
        String base64Data = Base64.getEncoder().encodeToString(textContent.getBytes());
        
        given()
            .contentType(ContentType.JSON)
            .body("{\"fileName\":\"pequeno.txt\",\"fileType\":\"text/plain\",\"base64Data\":\"" + base64Data + "\",\"compress\":false}")
            .when().post("/api/file-transfer/send")
            .then()
                .statusCode(200)
                .body("success", is(true))
                .body("algorithmUsed", is("NONE"));
    }
    
    @Test
    public void testInvalidBase64() {
        given()
            .contentType(ContentType.JSON)
            .body("{\"fileName\":\"invalido.txt\",\"fileType\":\"text/plain\",\"base64Data\":\"dados-invalidos!!!\",\"compress\":false}")
            .when().post("/api/file-transfer/send")
            .then()
                .statusCode(400)
                .body("success", is(false));
    }
    
    @Test
    public void testEmptyBase64() {
        given()
            .contentType(ContentType.JSON)
            .body("{\"fileName\":\"vazio.txt\",\"fileType\":\"text/plain\",\"base64Data\":\"\",\"compress\":false}")
            .when().post("/api/file-transfer/send")
            .then()
                .statusCode(400)
                .body("success", is(false))
                .body("message", containsString("vazio"));
    }
}
