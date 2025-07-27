package ssafy.i13e206;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing
@SpringBootApplication
public class I13e206Application {

	public static void main(String[] args) {
		SpringApplication.run(I13e206Application.class, args);
	}	
}