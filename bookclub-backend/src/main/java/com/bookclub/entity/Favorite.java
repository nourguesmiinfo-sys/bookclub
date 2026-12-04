package com.bookclub.entity;
import jakarta.persistence.*;
@Entity @Table(uniqueConstraints=@UniqueConstraint(columnNames={"user_id","book_id"}))
public class Favorite {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) private AppUser user;
 @ManyToOne(optional=false) private Book book;
 public Favorite(){} public Favorite(AppUser u,Book b){user=u;book=b;}
 public Long getId(){return id;} public AppUser getUser(){return user;} public Book getBook(){return book;}
}
