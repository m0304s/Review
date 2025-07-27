package ssafy.i13e206.user.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.user.entity.Local;

import java.util.Optional;
import java.util.UUID;

public interface LocalRepository extends JpaRepository<Local, UUID> {
    Optional<Local> findByLoginId(String loginId);
}
