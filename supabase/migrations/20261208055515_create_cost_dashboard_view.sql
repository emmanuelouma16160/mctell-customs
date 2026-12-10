
BEGIN;

CREATE VIEW public.admin_cost_dashboard
WITH (
    security_invoker = true,
    security_barrier = true
)
AS
SELECT
    profitability.*,

    profitability.unit_cost::numeric
        AS unit_cost_sort,

    profitability.gross_profit_per_unit::numeric
        AS gross_profit_sort

FROM public.admin_variant_profitability
    AS profitability

WHERE private.can_manage_catalogue();

REVOKE ALL
ON public.admin_cost_dashboard
FROM PUBLIC, anon, authenticated;

GRANT SELECT
ON public.admin_cost_dashboard
TO authenticated;

COMMENT ON VIEW public.admin_cost_dashboard IS
'Protected cost administration listing with numeric
sorting fields. Access requires authorized catalogue
management and the underlying financial permissions.';

COMMIT;
