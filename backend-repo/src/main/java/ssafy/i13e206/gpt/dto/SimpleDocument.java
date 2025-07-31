package ssafy.i13e206.gpt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashMap;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SimpleDocument {
    private String id;
    private String text;
    private Map<String, Object> metadata = new HashMap<>();
    
    public SimpleDocument(String id, String text) {
        this.id = id;
        this.text = text;
        this.metadata = new HashMap<>();
    }
    
    public void addMetadata(String key, Object value) {
        this.metadata.put(key, value);
    }
} 