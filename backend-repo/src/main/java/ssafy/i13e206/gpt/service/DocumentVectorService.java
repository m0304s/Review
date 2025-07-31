package ssafy.i13e206.gpt.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentVectorService {
    
    private final RestTemplate restTemplate;
    
    // 임시 저장소 (실제로는 Redis Vector Store 사용)
    private final Map<String, Document> documentStore = new ConcurrentHashMap<>();
    private final Map<String, String> contentStore = new ConcurrentHashMap<>();
    
    /**
     * URL로부터 문서 내용을 가져와서 벡터화하여 저장
     */
    public String storeDocumentFromUrl(String documentUrl, String documentType, Map<String, Object> metadata) {
        try {
            // URL에서 문서 내용 추출 (실제로는 PDF, DOC 파서 등이 필요)
            String content = extractContentFromUrl(documentUrl);
            
            if (content == null || content.trim().isEmpty()) {
                log.warn("문서 내용이 비어있습니다: {}", documentUrl);
                return null;
            }
            
            // 메타데이터 추가
            metadata.put("source_url", documentUrl);
            metadata.put("document_type", documentType);
            metadata.put("stored_at", System.currentTimeMillis());
            
            // Document 객체 생성
            String documentId = UUID.randomUUID().toString();
            Document document = new Document(documentId, content, metadata);
            
            // Vector Store에 저장 (임시 구현)
            documentStore.put(documentId, document);
            contentStore.put(documentId, content);
            
            log.info("문서가 벡터 스토어에 저장되었습니다. ID: {}, URL: {}", documentId, documentUrl);
            return documentId;
            
        } catch (Exception e) {
            log.error("문서 벡터화 및 저장 실패: {}", documentUrl, e);
            return null;
        }
    }
    
    /**
     * 유사한 문서들을 검색
     */
    public List<Document> searchSimilarDocuments(String query, int maxResults) {
        try {
            // 임시 구현: 간단한 키워드 매칭
            return documentStore.values().stream()
                    .filter(doc -> doc.getText().toLowerCase().contains(query.toLowerCase()))
                    .limit(maxResults)
                    .toList();
        } catch (Exception e) {
            log.error("벡터 검색 실패: {}", query, e);
            return List.of();
        }
    }
    
    /**
     * 특정 메타데이터로 필터링하여 검색
     */
    public List<Document> searchSimilarDocumentsWithFilter(String query, int maxResults, Map<String, Object> filterMetadata) {
        try {
            // 임시 구현: 메타데이터 필터링 + 키워드 매칭
            return documentStore.values().stream()
                    .filter(doc -> doc.getText().toLowerCase().contains(query.toLowerCase()))
                    .filter(doc -> filterMetadata.entrySet().stream()
                            .allMatch(entry -> doc.getMetadata().get(entry.getKey()).equals(entry.getValue())))
                    .limit(maxResults)
                    .toList();
        } catch (Exception e) {
            log.error("필터링된 벡터 검색 실패: {}", query, e);
            return List.of();
        }
    }
    
    /**
     * URL에서 문서 내용 추출 (간단한 구현)
     */
    private String extractContentFromUrl(String documentUrl) {
        try {
            // 실제로는 PDF, DOC 등의 파일 타입에 따라 다른 파서를 사용해야 함
            // 여기서는 간단한 텍스트 추출만 구현
            
            if (documentUrl.toLowerCase().endsWith(".txt")) {
                return restTemplate.getForObject(documentUrl, String.class);
            } else if (documentUrl.toLowerCase().endsWith(".pdf")) {
                // PDF 파싱 로직 (Apache PDFBox 등 사용)
                return extractPdfContent(documentUrl);
            } else {
                // 기타 파일 타입에 대한 기본 처리
                log.warn("지원하지 않는 파일 형식: {}", documentUrl);
                return "문서 내용을 추출할 수 없습니다.";
            }
        } catch (Exception e) {
            log.error("문서 내용 추출 실패: {}", documentUrl, e);
            return null;
        }
    }
    
    /**
     * PDF 내용 추출 (추후 구현)
     */
    private String extractPdfContent(String pdfUrl) {
        // Apache PDFBox를 사용한 PDF 파싱 로직
        // 현재는 플레이스홀더
        return "PDF 내용 (파싱 로직 구현 필요)";
    }
    
    /**
     * 벡터 스토어에서 문서 삭제
     */
    public void deleteDocument(String documentId) {
        try {
            documentStore.remove(documentId);
            contentStore.remove(documentId);
            log.info("문서가 벡터 스토어에서 삭제되었습니다. ID: {}", documentId);
        } catch (Exception e) {
            log.error("문서 삭제 실패: {}", documentId, e);
        }
    }
} 