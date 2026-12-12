package com.fleetos.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class CorsConfigTest {
  private static final String DASHBOARD_ORIGIN = "https://fleet-dashboard-one-sooty.vercel.app";

  @Test
  void allowsTheProductionDashboardToCallApiAndHealthEndpoints() {
    CorsConfigurationSource source = new CorsConfig().corsConfigurationSource(
        DASHBOARD_ORIGIN + ",https://fleet-dashboard-priyanshs-projects-b919d30f.vercel.app");

    for (String path : List.of("/api/v1/vehicles", "/actuator/health")) {
      MockHttpServletRequest request = new MockHttpServletRequest("OPTIONS", path);
      CorsConfiguration configuration = source.getCorsConfiguration(request);

      assertThat(configuration).isNotNull();
      assertThat(configuration.checkOrigin(DASHBOARD_ORIGIN)).isEqualTo(DASHBOARD_ORIGIN);
      assertThat(configuration.checkHttpMethod(org.springframework.http.HttpMethod.GET)).isNotNull();
      assertThat(configuration.checkHeaders(List.of("authorization", "content-type"))).isNotNull();
    }
  }

  @Test
  void rejectsOriginsNotInTheConfiguredAllowlist() {
    CorsConfigurationSource source = new CorsConfig().corsConfigurationSource(DASHBOARD_ORIGIN);
    MockHttpServletRequest request = new MockHttpServletRequest("OPTIONS", "/api/v1/vehicles");

    assertThat(source.getCorsConfiguration(request).checkOrigin("https://untrusted.example")).isNull();
  }
}
