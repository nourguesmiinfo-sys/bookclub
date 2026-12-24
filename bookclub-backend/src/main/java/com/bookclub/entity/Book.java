
package com.bookclub.entity;

import jakarta.persistence.*;

@Entity
public class Book {

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;

 @Column(nullable = false)
 private String title;

 @ManyToOne
 @JoinColumn(name = "author_id")
 private Author author;

 // Temporary compatibility with the old database column
 @Column(name = "author", insertable = false, updatable = false)
 private String legacyAuthor;

 @Column(length = 2000)
 private String description;

 private String genre;
 private String coverUrl;
 private String readingTime;

 public Book() {
 }

 public Book(String title, Author author, String description,
             String genre, String coverUrl, String readingTime) {
  this.title = title;
  this.author = author;
  this.description = description;
  this.genre = genre;
  this.coverUrl = coverUrl;
  this.readingTime = readingTime;
 }

 public Long getId() {
  return id;
 }

 public String getTitle() {
  return title;
 }

 public Author getAuthor() {
  return author;
 }

 public String getDescription() {
  return description;
 }

 public String getGenre() {
  return genre;
 }

 public String getCoverUrl() {
  return coverUrl;
 }

 public String getReadingTime() {
  return readingTime;
 }
 public void setTitle(String title) {
  this.title = title;
 }

 public void setDescription(String description) {
  this.description = description;
 }

 public void setGenre(String genre) {
  this.genre = genre;
 }

 public void setCoverUrl(String coverUrl) {
  this.coverUrl = coverUrl;
 }

 public void setReadingTime(String readingTime) {
  this.readingTime = readingTime;
 }


}
