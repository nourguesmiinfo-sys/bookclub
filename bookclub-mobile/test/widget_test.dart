import 'package:flutter_test/flutter_test.dart';
import 'package:book_club_mobile/main.dart';

void main() {
  testWidgets('Book Club app starts', (WidgetTester tester) async {
    await tester.pumpWidget(const BookClubApp());
    expect(find.byType(BookClubApp), findsOneWidget);
  });
}