package com.example.app.users;

import jakarta.persistence.*;

@Entity
@Table(name = "roles")
public class RoleEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  @Column(nullable = false, unique = true, length = 50)
  private String name;

  public RoleEntity() {}
  public RoleEntity(String name) { this.name = name; }

  public Integer getId() { return id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
}