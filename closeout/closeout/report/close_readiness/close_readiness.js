/* global erpnext */
frappe.query_reports["Close Readiness"] = {
	filters: [
		{
			fieldname: "company",
			label: __("Company"),
			fieldtype: "Link",
			options: "Company",
			default: frappe.defaults.get_user_default("Company"),
			reqd: 1,
		},
		{
			fieldname: "fiscal_year",
			label: __("Fiscal Year"),
			fieldtype: "Link",
			options: "Fiscal Year",
			default: erpnext.utils.get_fiscal_year(frappe.datetime.get_today()),
			reqd: 1,
		},
	],
	formatter(value, row, column, data, default_formatter) {
		value = default_formatter(value, row, column, data);
		if (column.fieldname === "status" && data) {
			const colour = data.status === "Pass" ? "green" : "red";
			value = `<span class="indicator-pill ${colour}">${data.status}</span>`;
		}
		if (column.fieldname === "view") {
			// the row carries what to open as JSON; the click handler below reads it back
			value =
				data && data.view
					? `<a class="closeout-view" data-view="${encodeURIComponent(data.view)}">${__(
							"View"
					  )}</a>`
					: "";
		}
		return value;
	},
};

// Opens the failing documents behind a check: one document, or a list with the check's own filters.
$(document).on("click", "a.closeout-view", function (event) {
	event.preventDefault();
	const view = JSON.parse(decodeURIComponent($(this).attr("data-view")));
	if (view.name) {
		frappe.set_route("Form", view.doctype, view.name);
		return;
	}
	// A plain 0 (docstatus: 0 for drafts) is dropped from the route and the list would show every
	// document, so numbers go as strings. Operator filters such as [">", 0] are not affected.
	frappe.route_options = Object.fromEntries(
		Object.entries(view.filters).map(([field, value]) => [
			field,
			typeof value === "number" ? String(value) : value,
		])
	);
	frappe.set_route("List", view.doctype, "List");
});
