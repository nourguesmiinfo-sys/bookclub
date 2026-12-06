
package com.bookclub.config;

import com.bookclub.entity.Author;
import com.bookclub.entity.Book;
import com.bookclub.repository.AuthorRepository;
import com.bookclub.repository.BookRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

 @Bean
 CommandLineRunner seed(BookRepository bookRepo, AuthorRepository authorRepo) {
  return args -> {

   List<BookData> books = List.of(
           new BookData("The Midnight Library", "Matt Haig",
                   "Between life and death there is a library, and within that library, the shelves go on forever. Every book offers a chance to try another life.",
                   "Fiction", "https://covers.openlibrary.org/b/isbn/9780525559474-L.jpg", "6h",
                   "https://covers.openlibrary.org/b/id/0-L.jpg"),

           new BookData("Pride and Prejudice", "Jane Austen",
                   "A witty, warm-hearted classic about first impressions, family and love.",
                   "Classic", "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg", "11h",
                   ""),

           new BookData("The Song of Achilles", "Madeline Miller",
                   "A lyrical retelling of an ancient story of friendship, loyalty and fate.",
                   "Fantasy", "https://covers.openlibrary.org/b/isbn/9780062060624-L.jpg", "9h",
                   ""),

           new BookData("Little Women", "Louisa May Alcott",
                   "Four sisters grow up, dream boldly and discover what home and family mean.",
                   "Classic", "https://covers.openlibrary.org/b/isbn/9780147514011-L.jpg", "18h",
                   ""),

           new BookData("The Seven Husbands of Evelyn Hugo", "Taylor Jenkins Reid",
                   "A legendary Hollywood star finally tells the story behind her glamorous life.",
                   "Fiction", "https://covers.openlibrary.org/b/isbn/9781501161933-L.jpg", "10h",
                   ""),

           new BookData("The House in the Cerulean Sea", "TJ Klune",
                   "A quiet case worker discovers an extraordinary home and a reason to hope.",
                   "Fantasy", "https://covers.openlibrary.org/b/isbn/9781250217288-L.jpg", "12h",
                   ""),

           new BookData("The Alchemist", "Paulo Coelho",
                   "A young shepherd travels in search of treasure and discovers the importance of following his dreams.",
                   "Fiction", "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg", "5h", ""),

           new BookData("A Good Girl's Guide to Murder", "Holly Jackson",
                   "A student investigates a closed murder case for a school project and discovers unexpected secrets.",
                   "Mystery", "https://covers.openlibrary.org/b/isbn/9781984896360-L.jpg", "9h", ""),

           new BookData("The Little Prince", "Antoine de Saint-Exupéry",
                   "A poetic tale about a young prince, his travels and the meaning of friendship.",
                   "Classic", "https://covers.openlibrary.org/b/isbn/9780156012195-L.jpg", "2h", ""),

           new BookData("The Hobbit", "J.R.R. Tolkien",
                   "Bilbo Baggins joins an unexpected adventure through a world of dragons, dwarves and magic.",
                   "Fantasy", "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg", "11h", ""),

           new BookData("The Book Thief", "Markus Zusak",
                   "A young girl discovers the power of books and words during World War II.",
                   "Historical Fiction", "https://covers.openlibrary.org/b/isbn/9780375842207-L.jpg", "14h", ""),

           new BookData("Wonder", "R.J. Palacio",
                   "A young boy enters a new school and teaches the people around him about kindness and acceptance.",
                   "Fiction", "https://covers.openlibrary.org/b/isbn/9780375869020-L.jpg", "6h", "")
   );

   for (BookData data : books) {

    Author author = authorRepo.findByNameIgnoreCase(data.author())
            .orElseGet(() -> authorRepo.save(
                    new Author(
                            data.author(),
                            "Discover the life, work and stories of " + data.author() + ".",
                            data.photoUrl()
                    )
            ));

    boolean exists = bookRepo.findAll().stream()
            .anyMatch(book -> book.getTitle().equalsIgnoreCase(data.title()));

    if (!exists) {
     bookRepo.save(new Book(
             data.title(),
             author,
             data.description(),
             data.genre(),
             data.coverUrl(),
             data.readingTime()
     ));
    }
   }
  };
 }

 private record BookData(
         String title,
         String author,
         String description,
         String genre,
         String coverUrl,
         String readingTime,
         String photoUrl
 ) {}
}
