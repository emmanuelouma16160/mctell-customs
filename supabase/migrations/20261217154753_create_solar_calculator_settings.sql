BEGIN;


-- ==================================================
-- MCTELL CUSTOMS
-- SOLAR CALCULATOR SETTINGS
-- ==================================================


-- ==================================================
-- 1. VERIFY EXISTING AUTHORIZATION DEPENDENCY
-- ==================================================

DO $$
BEGIN

    IF to_regprocedure(
        'private.can_manage_catalogue()'
    ) IS NULL THEN

        RAISE EXCEPTION
            'Required owner authorization function is missing.';

    END IF;


    IF NOT has_function_privilege(
        'authenticated',
        'private.can_manage_catalogue()',
        'EXECUTE'
    ) THEN

        RAISE EXCEPTION
            'Authenticated users cannot execute the existing owner authorization helper.';

    END IF;

END;
$$;


-- ==================================================
-- 2. CREATE SOLAR CALCULATOR SETTINGS TABLE
-- ==================================================

CREATE TABLE public.solar_calculator_settings (

    id TEXT PRIMARY KEY,

    peak_sun_hours NUMERIC NOT NULL,

    net_solar_yield_fraction NUMERIC NOT NULL,

    panel_watts NUMERIC NOT NULL,

    battery_usable_fraction NUMERIC NOT NULL,

    battery_delivery_efficiency NUMERIC NOT NULL,

    battery_unit_nominal_kwh NUMERIC NULL,

    is_published BOOLEAN
        GENERATED ALWAYS AS (
            id = 'published'
        ) STORED,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT now(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT now(),


    -- Only the draft and published settings slots
    -- may exist in this table.

    CONSTRAINT solar_settings_valid_id
        CHECK (
            id IN ('draft', 'published')
        ),


    CONSTRAINT solar_settings_valid_peak_sun_hours
        CHECK (
            peak_sun_hours >= 0.5
            AND peak_sun_hours <= 12
        ),


    CONSTRAINT solar_settings_valid_net_yield
        CHECK (
            net_solar_yield_fraction >= 0.1
            AND net_solar_yield_fraction <= 1
        ),


    CONSTRAINT solar_settings_valid_panel_watts
        CHECK (
            panel_watts >= 1
            AND panel_watts <= 2000
        ),


    CONSTRAINT solar_settings_valid_battery_usable
        CHECK (
            battery_usable_fraction >= 0.01
            AND battery_usable_fraction <= 1
        ),


    CONSTRAINT solar_settings_valid_battery_efficiency
        CHECK (
            battery_delivery_efficiency >= 0.01
            AND battery_delivery_efficiency <= 1
        ),


    CONSTRAINT solar_settings_valid_battery_capacity
        CHECK (
            battery_unit_nominal_kwh IS NULL

            OR (
                battery_unit_nominal_kwh >= 0.001

                AND battery_unit_nominal_kwh <= 100
            )
        )

);


-- ==================================================
-- 3. DOCUMENT THE SETTINGS TABLE
-- ==================================================

COMMENT ON TABLE public.solar_calculator_settings IS
    'Owner-managed draft and published assumptions for the McTell Customs preliminary solar energy calculator.';


COMMENT ON COLUMN
    public.solar_calculator_settings.peak_sun_hours
IS
    'Assessed peak sun hours used by the preliminary solar planning model.';


COMMENT ON COLUMN
    public.solar_calculator_settings.net_solar_yield_fraction
IS
    'Net solar production assumption represented as a fraction between 0 and 1.';


COMMENT ON COLUMN
    public.solar_calculator_settings.battery_usable_fraction
IS
    'Assumed usable fraction of nominal battery energy capacity.';


COMMENT ON COLUMN
    public.solar_calculator_settings.battery_delivery_efficiency
IS
    'Assumed one-way battery-to-load energy delivery efficiency.';


COMMENT ON COLUMN
    public.solar_calculator_settings.battery_unit_nominal_kwh
IS
    'Optional reference battery nominal energy capacity for energy-equivalent arithmetic estimates.';


-- ==================================================
-- 4. AUTOMATIC TIMESTAMP MANAGEMENT
-- ==================================================

CREATE FUNCTION private.solar_settings_set_timestamps()

RETURNS TRIGGER

LANGUAGE plpgsql

SECURITY INVOKER

SET search_path = ''

AS $$

BEGIN

    IF TG_OP = 'INSERT' THEN

        NEW.created_at :=
            pg_catalog.clock_timestamp();

    ELSIF TG_OP = 'UPDATE' THEN

        -- A draft cannot be converted into a
        -- published row by changing its identity.

        IF NEW.id IS DISTINCT FROM OLD.id THEN

            RAISE EXCEPTION
                'Solar settings record identity cannot be changed.'

                USING ERRCODE = '23514';

        END IF;


        NEW.created_at :=
            OLD.created_at;

    END IF;


    NEW.updated_at :=
        pg_catalog.clock_timestamp();


    RETURN NEW;

END;

$$;


REVOKE ALL
ON FUNCTION private.solar_settings_set_timestamps()
FROM PUBLIC, anon, authenticated;


-- ==================================================
-- 5. CREATE TIMESTAMP TRIGGER
-- ==================================================

CREATE TRIGGER solar_settings_timestamps

BEFORE INSERT OR UPDATE

ON public.solar_calculator_settings

FOR EACH ROW

EXECUTE FUNCTION
    private.solar_settings_set_timestamps();


-- ==================================================
-- 6. ENABLE ROW LEVEL SECURITY
-- ==================================================

ALTER TABLE public.solar_calculator_settings

ENABLE ROW LEVEL SECURITY;


-- ==================================================
-- 7. REMOVE DEFAULT PUBLIC ACCESS PRIVILEGES
-- ==================================================

REVOKE ALL PRIVILEGES

ON TABLE public.solar_calculator_settings

FROM PUBLIC, anon, authenticated;


-- ==================================================
-- 8. GRANT EXPLICIT TABLE PRIVILEGES
-- ==================================================

GRANT SELECT

ON TABLE public.solar_calculator_settings

TO anon, authenticated;


GRANT INSERT, UPDATE

ON TABLE public.solar_calculator_settings

TO authenticated;


-- ==================================================
-- 9. PUBLIC READ ACCESS
-- ==================================================

CREATE POLICY solar_settings_public_read

ON public.solar_calculator_settings

FOR SELECT

TO anon, authenticated

USING (

    id = 'published'

);


-- ==================================================
-- 10. OWNER READ ACCESS
-- ==================================================

CREATE POLICY solar_settings_owner_read

ON public.solar_calculator_settings

FOR SELECT

TO authenticated

USING (

    (SELECT private.can_manage_catalogue())

);


-- ==================================================
-- 11. OWNER INSERT ACCESS
-- ==================================================

CREATE POLICY solar_settings_owner_insert

ON public.solar_calculator_settings

FOR INSERT

TO authenticated

WITH CHECK (

    (SELECT private.can_manage_catalogue())

);


-- ==================================================
-- 12. OWNER UPDATE ACCESS
-- ==================================================

CREATE POLICY solar_settings_owner_update

ON public.solar_calculator_settings

FOR UPDATE

TO authenticated

USING (

    (SELECT private.can_manage_catalogue())

)

WITH CHECK (

    (SELECT private.can_manage_catalogue())

);


-- ==================================================
-- 13. NO DELETE POLICY
-- ==================================================

-- Normal customers and owners cannot delete settings
-- through the application Data API.
--
-- No DELETE privilege or DELETE policy is granted.


-- ==================================================
-- 14. INITIAL SETTINGS STATE
-- ==================================================

-- Intentionally leave the table empty.
--
-- No unverified assumptions are automatically
-- published.
--
-- The owner must configure the initial settings
-- before the public calculator becomes available.


COMMIT;