<script setup>
import { ref, watchEffect, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { toast } from "vue3-toastify";
import AlertBox from "~/components/common/alert-box.vue";
import StepperWizard from "~/components/common/stepper-wizard.vue";
import ProductDetailsForm from "~/components/dashboard/inventory/product-form/product-details-form.vue";
import ProductImagesForm from "~/components/dashboard/inventory/product-form/product-images-form.vue";
import ProductManageCombinationForm from "~/components/dashboard/inventory/product-form/product-manage-combination-form.vue";
import ProductReviewDetails from "~/components/dashboard/inventory/product-form/product-review-details.vue";
import ProductVariantsForm from "~/components/dashboard/inventory/product-form/product-variants-form.vue";
import {
  useCreateProduct,
  useUpdateProductImage,
  useUploadProductImages,
  useGetProductById,
  useUpdateProduct,
} from "~/composables/api/sales/inventory";
import { useSalesStore } from "~/stores/sales";
import LoadingIcon from "~/components/common/loading-icon.vue";
import { getProdSkuQty } from "~/utilities/products";
import { PRODUCT_DIMENSIONS } from "~/constants/product";

const form = ref({
  product_name: "",
  price: "",
  total_stock: "0",
  description: "",
  variants: [{ name: "", values: [] }],
});

const resetFormVariants = () => {
  form.value.variants = [{ name: "", values: [] }];
  form.value.price = "";
  form.value.total_stock = "0";
  variantCombinations.value = [];
};

const currentStep = ref(0);
const variantCombinations = ref([]);
const newProduct = ref();
const imageFiles = ref([]);
const imagePreviews = ref([]);

const router = useRouter();
const salesStore = useSalesStore();
const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
const { mutate: uploadProductImages, isPending: isUploading } = useUploadProductImages();
const { mutate: updateProductImage, isPending: isUpdating } = useUpdateProductImage();
const { mutate: updateProduct, isPending: isUpdatingProduct } = useUpdateProduct();

// edit product functionality ----------
const route = useRoute();
const productId = route.query.id;
const routeAction = route.query.action;
const productQuery = useGetProductById(productId);
const isLoading = computed(() => productQuery.isLoading.value);
const isEditing = ref(productId && routeAction !== "duplicate" ? true : false);

watchEffect(() => {
  if (productQuery.data.value) {
    const res = productQuery.data.value;

    form.value.product_name = res.product_name;
    form.value.price = res.price.toString();
    form.value.total_stock = getProdSkuQty(res) ?? res.total_stock.toString();
    form.value.description = res.description;

    // dimensions
    const dimension = PRODUCT_DIMENSIONS.find((dim) => dim.max_weight === Number(res.unit_weight));
    const { unit_height, unit_length, unit_width } = res;
    form.value.dimensions = dimension;
    form.value.unit_height = unit_height || dimension?.height;
    form.value.unit_length = unit_length || dimension?.depth;
    form.value.unit_width = unit_width || dimension?.width;

    // variants
    form.value.variants = res.variants.split(",").map((variant, index) => ({
      name: variant,
      values: res[`options${index + 1}`]?.split(",") || [],
    }));

    variantCombinations.value = res.sku.map((sku) => ({
      name: Array.from({
        length: Object.keys(sku).filter((key) => key.startsWith("option")).length,
      })
        .map((_, idx) => sku[`option${idx + 1}`])
        .filter(Boolean)
        .join(" / "),
      price: sku.price.toString(),
      quantity: sku.qty.toString(),
    }));

    // images
    imagePreviews.value = res.images.map((image) => image.image);
  }

  if (productQuery.error.value) {
    toast.error("Failed to fetch product details.");
  }
});

// edit product functionality ends here ----------
const hasVariant = ref(false);

watchEffect(() => {
  if (productQuery.data.value && productQuery.data.value.sku) {
    hasVariant.value = productQuery.data.value.sku.length > 1;
  }
});
const updateHasVariant = (val) => {
  hasVariant.value = val;
  if (!val) {
    resetFormVariants();
  }
};

const onSubmitProduct = () => {
  const options = form.value.variants.reduce((obj, item, idx) => {
    obj[`options${idx + 1}`] = item.values.join(",");
    return obj;
  }, {});

  const payload = {
    product_name: form.value.product_name,
    description: form.value.description,
    price: Number(form.value.price.replace(/[^0-9]/g, "")),
    total_stock: parseInt(form.value.total_stock),
    has_variant: form.value.variants.some((variant) => variant.values.length > 0),
    strict_stock_count: true,
    // dimensions
    unit_weight: form.value.unit_weight,
    unit_height: form.value.unit_height,
    unit_length: form.value.unit_length,
    unit_width: form.value.unit_width,
    // sku
    sku:
      variantCombinations.value.length > 1
        ? variantCombinations.value.map((combo) => {
            const skuOptions = form.value.variants.reduce((obj, item, idx) => {
              obj[`option${idx + 1}`] = `${combo.name.split(" / ")[idx]}`;
              return obj;
            }, {});

            return {
              ...skuOptions,
              price: Number(combo.price.replace(/[^0-9]/g, "")),
              qty: parseInt(combo.quantity),
            };
          })
        : [
            {
              option1: "",
              option2: "",
              option3: "",
              has_discount: false,
              sku_discount: "",
              sku_discount_type: "0",
              price: Number(form.value.price.replace(/[^0-9]/g, "")),
              qty: parseInt(form.value.total_stock),
            },
          ],
    // variants
    variants: form.value.variants.map((variant) => variant.name).join(","),
    ...options,
  };

  if (!productId || routeAction === "duplicate") {
    console.log("creating...", routeAction);
    console.log("payload:", payload);

    createProduct(payload, {
      onSuccess: (res) => {
        salesStore.setLatestProduct({ id: res.data.id, timestamp: Date.now() });
        newProduct.value = res.data;

        if (!imagePreviews.value.filter(Boolean).length) {
          toast.success(`Product: ${payload.product_name} created successfully`);
          router.push(`/dashboard/sales/inventory`);
          return;
        }
        const formData = new FormData();
        imageFiles.value.filter(Boolean).forEach((file) => formData.append("images[]", file));

        uploadProductImages(formData, {
          onSuccess: (uploadedImages) => {
            const image_ids = uploadedImages.map((x) => x.id);

            updateProductImage(
              { image_ids, prod_id: newProduct.value.id },
              {
                onSuccess: () => {
                  toast.success(`Product: ${payload.product_name} created successfully`);
                  router.push(`/dashboard/sales/inventory/`);
                },
                onError: () => {
                  toast.error("Product created but failed to link uploaded images.");
                  toast.info("Try uploading images later from the product page.");
                  router.push(`/dashboard/sales/inventory/`);
                },
              },
            );
          },
          onError: () => {
            toast.error("Product created but image upload failed.");
            toast.info("Try uploading images later from the product page.");
            router.push(`/dashboard/sales/inventory/`);
          },
        });
      },
    });
  } else {
    console.log("updating...");

    updateProduct(
      { id: productId, payload: payload },
      {
        onSuccess: (res) => {
          console.log("updated:", res.data);

          newProduct.value = res.data;

          if (!imagePreviews.value.filter(Boolean).length) {
            toast.success(`Product: ${payload.product_name} updated successfully`);
            router.push(`/dashboard/sales/inventory/`);
            return;
          }
          const formData = new FormData();
          imageFiles.value.filter(Boolean).forEach((file) => formData.append("images[]", file));

          uploadProductImages(formData, {
            onSuccess: (uploadedImages) => {
              const image_ids = uploadedImages.map((x) => x.id);

              updateProductImage(
                { image_ids, prod_id: newProduct.value.id },
                {
                  onSuccess: () => {
                    toast.success(`Product: ${payload.product_name} updated successfully`);
                    router.push(`/dashboard/sales/inventory/`);
                  },
                  onError: () => {
                    toast.error("Product updated but failed to link uploaded images.");
                    toast.info("Try uploading images later from the product page.");
                    router.push(`/dashboard/sales/inventory/`);
                  },
                },
              );
            },
            onError: () => {
              toast.error("Product updated but image upload failed.");
              toast.info("Try uploading images later from the product page.");
              router.push(`/dashboard/sales/inventory/`);
            },
          });
        },
      },
    );
  }
};

const steps = computed(() => {
  if (hasVariant.value) {
    return [1, 2, 3, 4];
  } else {
    return [1, 2, 3];
  }
});

const setImages = (d) => {
  imagePreviews.value = d.previews;
  imageFiles.value = d.images;
};
</script>

<template>
  <LoadingIcon v-if="isLoading" />

  <div v-else>
    <StepperWizard v-model="currentStep" :steps="steps">
      <template #default="{ step, onPrev, onNext }">
        <div v-if="step === 0" class="space-y-4">
          <AlertBox
            label="Product Details"
            text="Add images and details about your product, e.g. name, price"
          />
          <ProductImagesForm :previews="imagePreviews" @update:images="setImages" />
          <ProductDetailsForm
            v-model="form"
            :has-variant="hasVariant"
            :is-editing="isEditing"
            :button-text="hasVariant ? 'Next: Add Variants' : 'Next: Add Price and Stock'"
            @update:has-variant="updateHasVariant"
            @next="onNext"
          />
        </div>
        <ProductVariantsForm
          v-if="step === 1 && hasVariant"
          v-model="form"
          @next="onNext"
          @prev="onPrev"
        />
        <ProductManageCombinationForm
          v-if="(step === 2 && hasVariant) || (step === 1 && !hasVariant)"
          v-model="variantCombinations"
          :form="form"
          :is-editing="isEditing"
          @update:form="(v) => (form = v)"
          @next="onNext"
          @prev="onPrev"
        />
        <ProductReviewDetails
          v-if="step === 3 || (step === 2 && !hasVariant)"
          :variant-combinations="variantCombinations"
          :form="form"
          :image-previews="imagePreviews"
          :loading="isCreating || isUploading || isUpdating || isUpdatingProduct"
          @submit="onSubmitProduct"
          @prev="onPrev"
        />
      </template>
    </StepperWizard>
  </div>
</template>
