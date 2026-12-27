package com.bookclub.config;
import com.bookclub.security.JwtFilter;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
@Configuration
public class SecurityConfig {
@Value("${app.frontend.url:http://localhost:5173}")
private String frontendUrl;
 @Bean PasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder();}
 @Bean SecurityFilterChain filterChain(HttpSecurity http,JwtFilter jwt)throws Exception{
  http.csrf(c->c.disable()).cors(c->c.configurationSource(corsConfigurationSource()))
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
          .authorizeHttpRequests(a -> a
                  .requestMatchers("/api/auth/**", "/error").permitAll()

                  .requestMatchers(HttpMethod.GET, "/api/books/**").permitAll()
                  .requestMatchers(HttpMethod.GET, "/api/authors/**").permitAll()
                  .requestMatchers(HttpMethod.GET, "/api/reports/**").hasRole("ADMIN")
                  .requestMatchers(HttpMethod.DELETE, "/api/reports/**").hasRole("ADMIN")
                  .requestMatchers(HttpMethod.PUT, "/api/reports/**").hasRole("ADMIN")
                  .requestMatchers(HttpMethod.GET, "/api/users").authenticated()
                  .requestMatchers(
                          HttpMethod.PUT,
                          "/api/users/*/block",
                          "/api/users/*/unblock",
                          "/api/users/*/activate",
                          "/api/users/*/deactivate"
                  ).hasRole("ADMIN")

                  .requestMatchers(HttpMethod.DELETE, "/api/users/*").hasRole("ADMIN")

                  .requestMatchers(HttpMethod.PUT, "/api/authors/**").hasRole("AUTHOR")

                  .requestMatchers(HttpMethod.POST, "/api/books").hasRole("AUTHOR")
                  .requestMatchers(HttpMethod.PUT, "/api/books/**").hasAnyRole("AUTHOR", "ADMIN")
                  .requestMatchers(HttpMethod.DELETE, "/api/books/**").hasAnyRole("AUTHOR", "ADMIN")
                  .requestMatchers("/api/admin/settings/**").hasRole("ADMIN")
                  .requestMatchers("/api/admin/management/**").hasRole("ADMIN")
                  .anyRequest().authenticated())
   .addFilterBefore(jwt,UsernamePasswordAuthenticationFilter.class);
  return http.build();
 }

 @Bean
 CorsConfigurationSource corsConfigurationSource() {
  CorsConfiguration c = new CorsConfiguration();

  c.setAllowedOrigins(List.of(
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        frontendUrl
));

  c.setAllowedMethods(List.of(
          "GET", "POST", "PUT", "DELETE", "OPTIONS"
  ));

  c.setAllowedHeaders(List.of("*"));
  c.setAllowCredentials(true);

  UrlBasedCorsConfigurationSource s =
          new UrlBasedCorsConfigurationSource();

  s.registerCorsConfiguration("/**", c);

  return s;
 }

}
