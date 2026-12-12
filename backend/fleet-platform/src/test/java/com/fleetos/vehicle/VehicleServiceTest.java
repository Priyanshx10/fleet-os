package com.fleetos.vehicle;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VehicleServiceTest {
  @Mock private VehicleRepository repository;
  @InjectMocks private VehicleService service;

  @Test
  void createNormalizesAndPersistsTheVehicleRecord() {
    when(repository.findByVehicleNumber("DEMO-001")).thenReturn(Optional.empty());
    when(repository.findByVin("VIN-001")).thenReturn(Optional.empty());
    when(repository.save(any(Vehicle.class))).thenAnswer(invocation -> invocation.getArgument(0));

    Vehicle created = service.create("  demo-001 ", " vin-001 ", " Demo Motors ", " Model X ", " electric ", 82.5);

    assertThat(created.getVehicleNumber()).isEqualTo("DEMO-001");
    assertThat(created.getVin()).isEqualTo("VIN-001");
    assertThat(created.getManufacturer()).isEqualTo("Demo Motors");
    assertThat(created.getModel()).isEqualTo("Model X");
    assertThat(created.getVehicleType()).isEqualTo("ELECTRIC");
    assertThat(created.getBatteryPercentage()).isEqualTo(82.5);
    assertThat(created.getStatus()).isEqualTo(VehicleStatus.AVAILABLE);
    verify(repository).save(any(Vehicle.class));
  }

  @Test
  void createRejectsDuplicateVehicleNumbersBeforeSaving() {
    when(repository.findByVehicleNumber("DEMO-001"))
        .thenReturn(Optional.of(new Vehicle("DEMO-001", null, null, null, "ELECTRIC", 80)));

    assertThatThrownBy(() -> service.create("demo-001", null, null, null, "ELECTRIC", 80))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("Vehicle number already exists");

    verify(repository, never()).save(any(Vehicle.class));
  }

  @Test
  void createRejectsDuplicateVinsBeforeSaving() {
    when(repository.findByVehicleNumber("DEMO-002")).thenReturn(Optional.empty());
    when(repository.findByVin("VIN-001"))
        .thenReturn(Optional.of(new Vehicle("DEMO-001", "VIN-001", null, null, "ELECTRIC", 80)));

    assertThatThrownBy(() -> service.create("demo-002", "vin-001", null, null, "ELECTRIC", 80))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("VIN already exists");

    verify(repository, never()).save(any(Vehicle.class));
  }

  @Test
  void createRejectsBatteryOutsideTheSupportedRange() {
    assertThatThrownBy(() -> service.create("DEMO-003", null, null, null, "ELECTRIC", 101))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessageContaining("between 0 and 100");

    verifyNoInteractions(repository);
  }
}
