
package com.bookclub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "app_users")
public class AppUser {

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;

 @Column(nullable = false)
 private String name;

 @Column(nullable = false, unique = true)
 private String email;

 @Column(nullable = false)
 private String password;

 @Enumerated(EnumType.STRING)
 @Column(nullable = false)
 private UserRole role = UserRole.READER;

 private String avatarUrl;

 private LocalDateTime createdAt = LocalDateTime.now();

 @Column(nullable = false)
 private boolean blocked = false;

 @Column(nullable = false)
 private boolean active = true;

 public Long getId() {
  return id;
 }

 public String getName() {
  return name;
 }

 public String getEmail() {
  return email;
 }

 public String getPassword() {
  return password;
 }

 public UserRole getRole() {
  return role;
 }

 public String getAvatarUrl() {
  return avatarUrl;
 }

 public LocalDateTime getCreatedAt() {
  return createdAt;
 }

 public boolean isBlocked() {
  return blocked;
 }

 public boolean isActive() {
  return active;
 }

 public void setName(String v) {
  name = v;
 }

 public void setEmail(String v) {
  email = v;
 }

 public void setPassword(String v) {
  password = v;
 }

 public void setRole(UserRole v) {
  role = v;
 }

 public void setAvatarUrl(String avatarUrl) {
  this.avatarUrl = avatarUrl;
 }

 public void setBlocked(boolean blocked) {
  this.blocked = blocked;
 }

 public void setActive(boolean active) {
  this.active = active;
 }
}
