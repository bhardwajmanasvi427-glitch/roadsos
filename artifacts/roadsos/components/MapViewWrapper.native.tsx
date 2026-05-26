import React from "react";
import { StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";

import type { Service, ServiceType } from "@/data/mockServices";
import { serviceTypeConfig, USER_LOCATION } from "@/data/mockServices";

interface MapViewWrapperProps {
  services: Service[];
}

function getMarkerColor(type: ServiceType): string {
  return serviceTypeConfig[type]?.color ?? "#E53935";
}

export function MapViewWrapper({ services }: MapViewWrapperProps) {
  return (
    <MapView
      style={StyleSheet.absoluteFillObject}
      initialRegion={{
        latitude: USER_LOCATION.lat,
        longitude: USER_LOCATION.lng,
        latitudeDelta: 0.12,
        longitudeDelta: 0.12,
      }}
      showsUserLocation
      showsMyLocationButton={false}
      userInterfaceStyle="dark"
    >
      {services.map((service) => (
        <Marker
          key={service.id}
          coordinate={{ latitude: service.lat, longitude: service.lng }}
          pinColor={getMarkerColor(service.type)}
          title={service.name}
          description={`${service.distance} • ${service.isOpen ? "Open" : "Closed"}`}
        />
      ))}
    </MapView>
  );
}
