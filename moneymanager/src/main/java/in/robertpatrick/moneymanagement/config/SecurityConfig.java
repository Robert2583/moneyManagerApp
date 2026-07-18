package in.robertpatrick.moneymanagement.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import in.robertpatrick.moneymanagement.security.JwtRequestFilter;
import in.robertpatrick.moneymanagement.service.AppUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Map;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final AppUserDetailsService appUserDetailsService;
    private final JwtRequestFilter jwtRequestFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity) throws Exception {
        httpSecurity.cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        // Public self-registration disabled — all accounts are admin-created
                        .requestMatchers(HttpMethod.POST, "/register").denyAll()

                        // Public endpoints
                        .requestMatchers("/status", "/health", "/activate",
                                "/login", "/contact", "/password/**").permitAll()

                        // Categories: read is open to any authenticated user; write is ADMIN only
                        .requestMatchers(HttpMethod.GET, "/categories", "/categories/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/categories").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/categories/**").hasRole("ADMIN")

                        // Transaction recording & viewing — STAFF and ADMIN
                        .requestMatchers("/incomes/**", "/expenses/**").hasAnyRole("STAFF", "ADMIN")

                        // Dashboard — STAFF, MANAGER and ADMIN (manager sees business-wide, read-only)
                        .requestMatchers("/dashboard/**").hasAnyRole("STAFF", "MANAGER", "ADMIN")

                        // Transaction filtering — STAFF, MANAGER and ADMIN
                        .requestMatchers("/filter/**").hasAnyRole("STAFF", "MANAGER", "ADMIN")

                        // Excel download and email — STAFF and ADMIN
                        .requestMatchers("/excel/**", "/email/**").hasAnyRole("STAFF", "ADMIN")

                        // Business-wide reports — MANAGER and ADMIN
                        .requestMatchers("/reports/**").hasAnyRole("MANAGER", "ADMIN")

                        // Admin user management — ADMIN only
                        .requestMatchers("/admin/**").hasRole("ADMIN")

                        // Profile and password reset — any authenticated user
                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(ex -> ex
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(403);
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            new ObjectMapper().writeValue(response.getWriter(),
                                    Map.of("message", "You do not have permission to perform this action"));
                        })
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(401);
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            new ObjectMapper().writeValue(response.getWriter(),
                                    Map.of("message", "Authentication required"));
                        })
                );
        return httpSecurity.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider();
        authenticationProvider.setUserDetailsService(appUserDetailsService);
        authenticationProvider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authenticationProvider);
    }
}
