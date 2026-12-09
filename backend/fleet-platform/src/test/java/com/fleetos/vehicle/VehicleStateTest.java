package com.fleetos.vehicle;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class VehicleStateTest {
 @Test void vehicleStartsAvailable(){Vehicle v=new Vehicle("F-001","VIN-001","Demo","Model","EV",80);assertEquals(VehicleStatus.AVAILABLE,v.getStatus());}
 @Test void invalidTransitionIsRejected(){Vehicle v=new Vehicle("F-002","VIN-002","Demo","Model","EV",80);assertThrows(IllegalStateException.class,()->v.transition(VehicleStatus.ON_MISSION));}
 @Test void validReservationFlow(){Vehicle v=new Vehicle("F-003","VIN-003","Demo","Model","EV",80);v.transition(VehicleStatus.RESERVED);v.transition(VehicleStatus.ASSIGNED);assertEquals(VehicleStatus.ASSIGNED,v.getStatus());}
}
