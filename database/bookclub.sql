-- Book Club PostgreSQL schema
-- Create the database `bookclub_db` in pgAdmin first, then run this script
-- while connected to that database.
-- Spring Boot / Hibernate can also create these tables automatically when
-- spring.jpa.hibernate.ddl-auto=update is enabled.

CREATE TABLE IF NOT EXISTS app_users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS book (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    genre VARCHAR(255),
    cover_url VARCHAR(255),
    reading_time VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS favorite (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_users(id),
    book_id BIGINT NOT NULL REFERENCES book(id),
    CONSTRAINT uq_favorite_user_book UNIQUE (user_id, book_id)
);

CREATE TABLE IF NOT EXISTS review (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_users(id),
    book_id BIGINT NOT NULL REFERENCES book(id),
    rating INTEGER NOT NULL,
    comment VARCHAR(2000),
    created_at TIMESTAMP
);
