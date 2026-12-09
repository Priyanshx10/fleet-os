package com.fleetos.maintenance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
public interface MaintenanceRepository extends JpaRepository<MaintenanceWorkOrder,UUID>{}
