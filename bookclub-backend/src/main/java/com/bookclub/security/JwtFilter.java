
package com.bookclub.security;

import com.bookclub.repository.UserRepository;
import jakarta.servlet.*;
import jakarta.servlet.http.*;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtFilter extends OncePerRequestFilter {

 private final JwtService jwt;
 private final UserRepository users;

 public JwtFilter(JwtService j, UserRepository u) {
  jwt = j;
  users = u;
 }

 @Override
 protected void doFilterInternal(
         HttpServletRequest req,
         HttpServletResponse res,
         FilterChain chain
 ) throws ServletException, IOException {

  String h = req.getHeader("Authorization");

  if (h != null && h.startsWith("Bearer ")) {
   try {
    String email = jwt.extractEmail(h.substring(7));

    users.findByEmail(email).ifPresent(u -> {

     // Reject blocked or deactivated accounts
     if (u.isBlocked() || !u.isActive()) {
      return;
     }

     String authority = "ROLE_" + u.getRole().name();

     UsernamePasswordAuthenticationToken authentication =
             new UsernamePasswordAuthenticationToken(
                     u.getEmail(),
                     null,
                     List.of(new SimpleGrantedAuthority(authority))
             );

     SecurityContextHolder.getContext()
             .setAuthentication(authentication);
    });

   } catch (Exception ignored) {
    // Invalid token: continue without authentication.
   }
  }

  chain.doFilter(req, res);
 }
}
