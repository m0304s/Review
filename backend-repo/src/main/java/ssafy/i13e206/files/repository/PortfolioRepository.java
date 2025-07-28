package ssafy.i13e206.files.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.files.entity.Portfolio;

public interface PortfolioRepository  extends JpaRepository<Portfolio, Long> {
}
