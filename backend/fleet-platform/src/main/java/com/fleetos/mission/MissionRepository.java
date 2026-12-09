package com.fleetos.mission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface MissionRepository extends JpaRepository<Mission,UUID>{List<Mission> findByStatus(MissionStatus status);}
