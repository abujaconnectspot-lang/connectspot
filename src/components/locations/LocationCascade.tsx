"use client";

import { useMemo, useState } from "react";
import { Field, Input, Select } from "@/components/ui/form";
import { COUNTRIES, getStates, getAreasForState } from "@/lib/locations";

export interface LocationCascadeValue {
  country: string;
  state: string;
  city: string;
  neighbourhood: string;
}

interface LocationCascadeProps {
  value: LocationCascadeValue;
  onChange: (next: LocationCascadeValue) => void;
}

export function LocationCascade({ value, onChange }: LocationCascadeProps) {
  const [countrySearch, setCountrySearch] = useState("");
  const [stateSearch, setStateSearch] = useState("");
  const [citySearch, setCitySearch] = useState("");

  const countryOptions = useMemo(
    () =>
      COUNTRIES.filter((country) =>
        country.name.toLowerCase().includes(countrySearch.trim().toLowerCase()),
      ),
    [countrySearch],
  );

  const selectedCountry = COUNTRIES.find((country) => country.name === value.country);
  const stateOptions = useMemo(() => {
    const states = selectedCountry ? selectedCountry.states : [];
    return states.filter((state) => state.name.toLowerCase().includes(stateSearch.trim().toLowerCase()));
  }, [selectedCountry, stateSearch]);

  const selectedState = selectedCountry?.states.find((state) => state.name === value.state);
  const areaOptions = useMemo(() => {
    if (!selectedState) return [];
    return selectedState.areas.filter((area) =>
      area.name.toLowerCase().includes(citySearch.trim().toLowerCase()),
    );
  }, [selectedState, citySearch]);

  return (
    <div className="space-y-4">
      <Field label="Country" htmlFor="location-country">
        <Input
          id="location-country-search"
          placeholder="Search countries"
          value={countrySearch}
          onChange={(e) => setCountrySearch(e.target.value)}
          className="mb-2"
        />
        <Select
          id="location-country"
          value={value.country}
          onChange={(e) => {
            const country = e.target.value;
            onChange({ country, state: "", city: "", neighbourhood: "" });
          }}
        >
          <option value="">Select country</option>
          {countryOptions.map((country) => (
            <option key={country.id} value={country.name}>
              {country.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="State / Region" htmlFor="location-state">
        <Input
          id="location-state-search"
          placeholder="Search states / regions"
          value={stateSearch}
          onChange={(e) => setStateSearch(e.target.value)}
          className="mb-2"
        />
        <Select
          id="location-state"
          value={value.state}
          onChange={(e) => {
            const state = e.target.value;
            onChange({ country: value.country, state, city: "", neighbourhood: "" });
          }}
        >
          <option value="">Select state / region</option>
          {stateOptions.map((state) => (
            <option key={state.id} value={state.name}>
              {state.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="City / Neighbourhood" htmlFor="location-city">
        <Input
          id="location-city-search"
          placeholder="Search cities / neighbourhoods"
          value={citySearch}
          onChange={(e) => setCitySearch(e.target.value)}
          className="mb-2"
        />
        <Select
          id="location-city"
          value={value.city}
          onChange={(e) => {
            const city = e.target.value;
            onChange({ country: value.country, state: value.state, city, neighbourhood: city });
          }}
        >
          <option value="">Select city / neighbourhood</option>
          {areaOptions.map((area) => (
            <option key={area.id} value={area.name}>
              {area.name}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}
