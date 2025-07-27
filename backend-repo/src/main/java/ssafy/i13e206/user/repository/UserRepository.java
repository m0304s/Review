package ssafy.i13e206.user.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ssafy.i13e206.user.entity.User;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
}
