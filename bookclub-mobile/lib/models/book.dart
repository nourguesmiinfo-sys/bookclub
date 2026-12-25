class Book {
  final int id;
  final String title;
  final String author;
  final String description;
  final String genre;
  final String coverUrl;
  final String readingTime;
  final int? authorId;

  const Book({
    required this.id,
    required this.title,
    required this.author,
    this.description = '',
    this.genre = '',
    this.coverUrl = '',
    this.readingTime = '',
    this.authorId,
  });

  factory Book.fromJson(Map<String, dynamic> json) => Book(
        id: _asInt(json['id']),
        title: '${json['title'] ?? 'Untitled'}',
        author: '${json['author'] ?? 'Unknown author'}',
        description: '${json['description'] ?? ''}',
        genre: '${json['genre'] ?? ''}',
        coverUrl: '${json['coverUrl'] ?? ''}',
        readingTime: '${json['readingTime'] ?? ''}',
        authorId: json['authorId'] == null ? null : _asInt(json['authorId']),
      );

  static int _asInt(dynamic value) => value is int ? value : int.tryParse('$value') ?? 0;
}
