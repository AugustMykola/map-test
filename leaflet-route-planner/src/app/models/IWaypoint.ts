export interface IWaypoint {
  id: number;
  lat: number;
  lng: number;
  alt?: number;
  /** optional marker visual type, e.g. 'red' | 'green' | 'blue' | 'default' */
  icon?: string;
  /**
   * Optional custom image URL for the marker. If provided, this image will be used
   * as a Leaflet icon instead of the default marker or CSS-based icon.
   */
  image?: string;
  /**
   * Kind of waypoint: 'route' are points used for building routes (connected with lines),
   * 'marker' are standalone map markers that are not linked by route lines.
   * If omitted (legacy data) it is treated as a route point for backward compatibility.
   */
  kind?: 'route' | 'marker';
}
