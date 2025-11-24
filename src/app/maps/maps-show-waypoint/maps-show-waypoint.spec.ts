import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapsShowWaypoint } from './maps-show-waypoint';

describe('MapsShowWaypoint', () => {
  let component: MapsShowWaypoint;
  let fixture: ComponentFixture<MapsShowWaypoint>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapsShowWaypoint]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapsShowWaypoint);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
