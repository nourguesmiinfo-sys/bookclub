package com.bookclub.entity;
import jakarta.persistence.*; import java.time.LocalDateTime;
@Entity
public class Review {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser user;
 @ManyToOne(optional=false) private Book book;
 private int rating;
 @Column(length=2000) private String comment;
 private LocalDateTime createdAt=LocalDateTime.now();
 public Review(){} public Review(AppUser u,Book b,int r,String c){user=u;book=b;rating=r;comment=c;}
 public Long getId(){return id;} public AppUser getUser(){return user;} public Book getBook(){return book;}
 public int getRating(){return rating;} public String getComment(){return comment;} public LocalDateTime getCreatedAt(){return createdAt;}
}
