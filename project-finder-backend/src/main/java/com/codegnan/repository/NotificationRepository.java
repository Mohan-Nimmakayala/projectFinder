package com.codegnan.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // Fetch a user's chronological notification feed
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Used to display the unread count badge on the React navbar
    long countByUserIdAndIsReadFalse(Long userId);
}