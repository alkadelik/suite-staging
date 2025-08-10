import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useSalesStore = defineStore(
  "sales",
  () => {
    /*** Customers ***/
    const customers = ref([]);
    const totalCustomers = computed(() => customers.value.length);
    const latestCustomer = ref({ id: null, timestamp: null });
    const INIT_CUSTOMER_RANGE = { label: "This Month", value: "this_month" };

    const customerRange = ref(INIT_CUSTOMER_RANGE);

    const setCustomerRange = (newRange) => {
      customerRange.value = newRange;
    };

    const setLatestCustomer = (newVal) => {
      latestCustomer.value = newVal;
    };

    const setCustomers = (customerList) => {
      customers.value = customerList;
    };

    const addCustomer = (customer) => {
      customers.value.unshift(customer);
    };

    const updateCustomer = (updatedCustomer) => {
      const index = customers.value.findIndex((c) => c.id === updatedCustomer.id);
      if (index !== -1) {
        customers.value[index] = updatedCustomer;
      }
    };

    const removeCustomer = (customerId) => {
      customers.value = customers.value.filter((customer) => customer.id !== customerId);
    };

    const getCustomerById = (id) => {
      return customers.value.find((customer) => customer.id === id) || null;
    };

    /*** Products/Inventory ***/
    const products = ref([]);
    const totalProducts = computed(() => products.value.length);
    const latestProduct = ref({ id: null, timestamp: null });

    const setLatestProduct = (newVal) => {
      latestProduct.value = newVal;
    };

    const setProducts = (productList) => {
      products.value = productList;
    };

    const addProduct = (product) => {
      products.value.unshift(product);
    };

    const getProductById = (id) => {
      return products.value.find((prod) => prod.id === id) || null;
    };

    /*** Orders Management ***/
    const INIT_RANGE = { label: "This Month", value: "this_month" };

    const orderRange = ref(INIT_RANGE);
    const latestOrder = ref({ id: null, timestamp: null });

    const setOrderRange = (newRange) => {
      orderRange.value = newRange;
    };

    const resetOrderRange = () => {
      orderRange.value = INIT_RANGE;
    };

    const setLatestOrder = (newVal) => {
      latestOrder.value = newVal;
    };

    // Modals

    const showOrderModal = ref(false);
    const showProductModal = ref(false);
    const showCustomerModal = ref(false);

    const setOrderModal = (val) => {
      showOrderModal.value = val;
    };
    const setProductModal = (val) => {
      showProductModal.value = val;
    };
    const setCustomerModal = (val) => {
      showCustomerModal.value = val;
    };

    const resetSalesStore = () => {
      customers.value = [];
      products.value = [];
    };

    return {
      customers,
      totalCustomers,
      customerRange,
      setCustomerRange,
      setCustomers,
      addCustomer,
      updateCustomer,
      removeCustomer,
      getCustomerById,
      latestCustomer,
      setLatestCustomer,
      //
      products,
      totalProducts,
      setProducts,
      addProduct,
      getProductById,
      latestProduct,
      setLatestProduct,
      //
      orderRange,
      latestOrder,
      setOrderRange,
      setLatestOrder,
      resetOrderRange,
      //
      showOrderModal,
      showCustomerModal,
      showProductModal,

      setCustomerModal,
      setProductModal,
      setOrderModal,

      //
      resetSalesStore,
    };
  },
  { persist: true },
);
