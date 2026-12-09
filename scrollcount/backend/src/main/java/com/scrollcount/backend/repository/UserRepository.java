package com.scrollcount.backend.repository;

import com.scrollcount.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<User> findByInviteCodeIgnoreCase(String inviteCode);
    boolean existsByInviteCode(String inviteCode);
}
