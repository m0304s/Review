package ssafy.i13e206.global.config;


import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.redis.RedisVectorStore;
import org.springframework.ai.vectorstore.redis.RedisVectorStore.MetadataField;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import redis.clients.jedis.JedisPooled;

@Configuration
public class AiConfig {
    @Value("${spring.data.redis.host}")
    private String redisHost;

    @Value("${spring.data.redis.port}")
    private int redisPort;

    @Bean
    public JedisPooled jedisPooled() {
        return new JedisPooled(redisHost, redisPort);
    }

    /**
     * 수동으로 RedisVectorStore 빈을 생성
     *
     * @param jedisPooled    Redis 클라이언트 빈
     * @param embeddingModel EmbeddingModel 빈
     * @return 커스텀 설정이 적용된 VectorStore
     */
    @Bean
    public VectorStore vectorStore(JedisPooled jedisPooled, EmbeddingModel embeddingModel) {
        return RedisVectorStore.builder(jedisPooled, embeddingModel)
                .indexName("userUploadedFile:") // 사용할 인덱스 이름
                .prefix("file-embedding:")    // Redis에 저장될 키의 접두사
                .initializeSchema(true)      // 애플리케이션 시작 시 인덱스가 없으면 자동 생성
                .metadataFields(             // 필터링에 사용할 메타데이터 필드를 명시적으로 정의
                        MetadataField.tag("fileUuid"),
                        MetadataField.tag("fileType"),
                        MetadataField.tag("enterpriseName"),
                        MetadataField.tag("position"),
                        MetadataField.tag("userId")
                )
                .build();
    }
}
