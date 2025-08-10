<template>
  <div>
    <button @click="downloadCSV">Download CSV</button>
  </div>
</template>

<script setup>
import { fetchCustomers } from "~/composables/api/sales/customers";

const downloadCSV = async () => {
  try {
    let allResults = [];
    let page = 0;
    const limit = 20;
    let hasNext = true;

    while (hasNext) {
      let offset = page * limit;
      const data = await fetchCustomers({ limit, offset });
      console.log(data.data.data.results);

      allResults = allResults.concat(data.data.data.results);
      page += 1;
      hasNext = data.data.data.next;
    }

    const fieldsToInclude = ["first_name", "last_name", "phone"]; // Customize as needed
    const csv = convertToCSV(allResults, fieldsToInclude);

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute("download", "customers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Failed to download CSV:", error);
  }
};

// Convert array of objects to CSV
function convertToCSV(data, fields) {
  if (!Array.isArray(data) || data.length === 0) return "";

  const headers = fields.join(",");
  const rows = data.map((row) =>
    fields.map((field) => `"${String(row[field] ?? "").replace(/"/g, '""')}"`).join(","),
  );
  return [headers, ...rows].join("\n");
}
</script>
