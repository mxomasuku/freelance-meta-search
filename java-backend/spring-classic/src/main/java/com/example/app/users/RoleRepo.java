package com.example.app.users;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RoleRepo extends JpaRepository<RoleEntity, Integer> {
  Optional<RoleEntity> findByName(String name);
}