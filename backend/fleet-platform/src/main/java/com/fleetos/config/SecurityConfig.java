package com.fleetos.config;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
@Configuration
public class SecurityConfig {
  @Bean PasswordEncoder passwordEncoder() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }
  @Bean UserDetailsService users(PasswordEncoder encoder,
      @Value("${FLEETOS_ADMIN_USER:admin}") String username,
      @Value("${FLEETOS_ADMIN_PASSWORD:fleetos-demo-change-me}") String password) {
    return new InMemoryUserDetailsManager(User.withUsername(username).password(encoder.encode(password)).roles("ADMIN","OPERATOR").build());
  }
  @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
    return http.cors(Customizer.withDefaults()).csrf(csrf -> csrf.disable())
      .authorizeHttpRequests(auth -> auth.requestMatchers("/actuator/health","/actuator/info").permitAll().anyRequest().authenticated())
      .httpBasic(Customizer.withDefaults()).build();
  }
}
