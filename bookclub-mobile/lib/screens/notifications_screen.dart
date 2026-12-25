
import 'dart:async';
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../widgets/app_widgets.dart';
import 'messages_screen.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() =>
      _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  List<dynamic> _items = [];
  bool _loading = true;
  Timer? _refreshTimer;
  bool _isRefreshing = false;

  @override
  void initState() {
    super.initState();
    _load();

    // Refresh notifications automatically every 10 seconds.
    _refreshTimer = Timer.periodic(
      const Duration(seconds: 10),
      (_) => _load(silent: true),
    );
  }

  @override
  void dispose() {
    _refreshTimer?.cancel();
    super.dispose();
  }

  Future<void> _load({bool silent = false}) async {
    if (_isRefreshing || !mounted) return;

    _isRefreshing = true;

    if (!silent && mounted) {
      setState(() => _loading = true);
    }

    try {
      final result =
          await ApiService.instance.get('/notifications');

      if (mounted) {
        setState(() {
          _items = result as List;
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        if (!silent) showMessage(context, e.toString());
        setState(() => _loading = false);
      }
    } finally {
      _isRefreshing = false;
    }
  }

  Future<void> _markRead(int id) async {
    try {
      await ApiService.instance.put('/notifications/$id/read');

      if (!mounted) return;

      setState(() {
        final index = _items.indexWhere(
          (item) => (item['id'] as num).toInt() == id,
        );

        if (index != -1) {
          _items[index]['read'] = true;
        }
      });
    } catch (e) {
      if (mounted) showMessage(context, e.toString());
    }
  }

  Future<void> _markAll() async {
    try {
      await ApiService.instance.put('/notifications/read-all');
      await _load();

      if (mounted) {
        showMessage(context, 'All notifications marked as read.');
      }
    } catch (e) {
      if (mounted) showMessage(context, e.toString());
    }
  }

  Future<void> _deleteNotification(int id) async {
    try {
      await ApiService.instance.delete('/notifications/$id');

      if (!mounted) return;

      setState(() {
        _items.removeWhere(
          (item) => (item['id'] as num).toInt() == id,
        );
      });

      showMessage(context, 'Notification deleted.');
    } catch (e) {
      if (mounted) showMessage(context, e.toString());
    }
  }

  Future<void> _openNotification(
      Map<String, dynamic> n) async {
    final id = (n['id'] as num).toInt();
    final link = '${n['link'] ?? ''}';

    if (n['type'] != 'MESSAGE' ||
        !link.startsWith('/messages/')) {
      await _markRead(id);
      return;
    }

    final senderId = int.tryParse(
      link.substring('/messages/'.length),
    );

    if (senderId == null) {
      if (mounted) {
        showMessage(context, 'Invalid conversation link.');
      }
      return;
    }

    try {
      final users =
          await ApiService.instance.get('/users') as List;

      final matchingUsers = users.where(
        (u) => (u['id'] as num).toInt() == senderId,
      );

      if (matchingUsers.isEmpty) {
        if (mounted) {
          showMessage(
              context, 'This member could not be found.');
        }
        return;
      }

      final user = Map<String, dynamic>.from(
        matchingUsers.first as Map,
      );

      await _markRead(id);

      if (!mounted) return;

      await Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => ConversationScreen(user: user),
        ),
      );
    } catch (e) {
      if (mounted) showMessage(context, e.toString());
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: _markAll,
            child: const Text('Mark all read'),
          ),
        ],
      ),
      body: _loading
          ? const LoadingView()
          : _items.isEmpty
              ? const EmptyView(
                  title: 'You are all caught up',
                  subtitle: 'New activity will appear here.',
                  icon: Icons.notifications_none,
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _items.length,
                    itemBuilder: (context, i) {
                      final n = Map<String, dynamic>.from(
                        _items[i] as Map,
                      );

                      final id = (n['id'] as num).toInt();
                      final read = n['read'] == true;

                      return Padding(
                        padding:
                            const EdgeInsets.only(bottom: 8),
                        child: SectionCard(
                          child: Row(
                            crossAxisAlignment:
                                CrossAxisAlignment.start,
                            children: [
                              Icon(
                                read
                                    ? Icons.notifications_none
                                    : Icons.notifications_active_outlined,
                                color: read ? muted : rust,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: InkWell(
                                  onTap: () =>
                                      _openNotification(n),
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        '${n['actorName'] ?? 'Book Club'}',
                                        style: const TextStyle(
                                          fontWeight:
                                              FontWeight.w800,
                                          color: ink,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        '${n['message'] ?? ''}',
                                        style: const TextStyle(
                                          color: muted,
                                          height: 1.35,
                                        ),
                                      ),
                                      const SizedBox(height: 6),
                                      Text(
                                        '${n['createdAt'] ?? ''}',
                                        style: const TextStyle(
                                          color: muted,
                                          fontSize: 10,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                              if (!read)
                                const Padding(
                                  padding: EdgeInsets.only(top: 8),
                                  child: CircleAvatar(
                                    radius: 4,
                                    backgroundColor: rust,
                                  ),
                                ),
                              IconButton(
                                tooltip: 'Delete notification',
                                icon: const Icon(
                                  Icons.delete_outline,
                                  color: Colors.red,
                                ),
                                onPressed: () =>
                                    _deleteNotification(id),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
