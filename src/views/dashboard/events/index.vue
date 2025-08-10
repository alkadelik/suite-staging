<script setup>
import { Icon } from "@iconify/vue";
import { computed, ref, watch } from "vue";

import { useRouter } from "vue-router";
import { toast } from "vue3-toastify";
import AppButton from "~/components/common/app-button.vue";
import LoadingIcon from "~/components/common/loading-icon.vue";
import SearchBar from "~/components/common/search-bar.vue";
import Tabs from "~/components/common/tabs.vue";
import EmptyData from "~/components/dashboard/empty-data.vue";
import DeleteEventModal from "~/components/dashboard/events/delete-event-modal.vue";
import EventCard from "~/components/dashboard/events/event-card.vue";
import { useGetPopupEvents } from "~/composables/api/events";
// import { useDebouncedRef } from "~/composables/useDebouncedRef";

const activeStatus = ref("all");

const tabOptions = [
  { label: "All", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
];

const router = useRouter();
const searchValue = ref("");
const page = ref(0);
const allPaginatedEvents = ref([]);
const showDelete = ref(false);
const activeEvent = ref(null);

// const debouncedSearch = useDebouncedRef(searchValue, 750, () => {
//   page.value = 0;
//   activeStatus.value = "all";
// });

const combinedFilters = computed(() => ({
  // ...(debouncedSearch.value ? { search: debouncedSearch.value } : {}),
  // ...(activeStatus.value && activeStatus.value !== "all" ? { status: activeStatus.value } : {}),
  limit: 20,
  offset: page.value * 20,
  filter: activeStatus.value === "all" ? undefined : activeStatus.value,
}));

const { data: myEvents, isPending, isFetching, refetch } = useGetPopupEvents(combinedFilters);

// Append new orders to list when data changes
watch(
  () => myEvents.value?.results,
  (newEvents) => {
    if (newEvents) {
      if (page.value === 0) {
        allPaginatedEvents.value = [...newEvents];
      } else {
        allPaginatedEvents.value = [...allPaginatedEvents.value, ...newEvents];
      }
    }
  },
);

const handleLoadMore = () => {
  if (myEvents.value?.next) {
    page.value += 1;
  } else {
    toast.info("Last Page");
  }
};
</script>

<template>
  <div>
    <section class="mb-8">
      <h3 class="text-lg mb-2 font-semibold">Upcoming PopUps</h3>
      <div
        class="bg-gradient-to-br from-brand-600 via-brand-500 to-brand-600 rounded-lg h-24 w-full"
      ></div>
    </section>

    <EmptyData
      v-if="
        !allPaginatedEvents.length &&
        !isPending &&
        !isFetching &&
        !searchValue &&
        activeStatus === 'all'
      "
      variant="order"
      title="No PopUp created yet"
      subtitle="You have no popup yet"
      :show-action="false"
    />

    <section v-else>
      <h3 class="text-base font-semibold mb-2">My PopUps ({{ allPaginatedEvents.length || 0 }})</h3>
      <!-- <h3 class="text-base font-semibold mb-2">My PopUps ({{ filteredEvents.length }})</h3> -->
      <SearchBar v-model="searchValue" placeholder="Search by name" />

      <Tabs v-if="!searchValue" v-model="activeStatus" :tabs="tabOptions" equal class="mt-4" />

      <LoadingIcon v-if="(isPending || isFetching) && !page" />

      <div v-else class="space-y-4" :class="{ 'mt-4': searchValue }">
        <EventCard
          v-for="(evt, index) in allPaginatedEvents"
          :key="index"
          :event="evt"
          @click="() => router.push(`/dashboard/sales/events/${evt.id}`)"
          @delete="() => ((activeEvent = evt), (showDelete = true))"
        />
      </div>

      <div
        v-if="searchValue && !allPaginatedEvents.length && !isPending"
        class="flex flex-col justify-center items-center gap-1 py-4"
      >
        <Icon icon="solar:sad-circle-bold-duotone" class="text-brand-300 h-14 w-14" />
        <p class="text-sm text-brand-400">
          No popup matches the {{ searchValue ? "search" : "filters" }}
        </p>
      </div>
      <div v-if="myEvents?.next && allPaginatedEvents.length" class="flex justify-center mt-4">
        <AppButton
          variant="tonal"
          label="Load More"
          small
          :disabled="!myEvents?.next"
          class="w-2/3 sm:w-1/2 md:w-1/3"
          :loading="isPending || isFetching"
          @click="handleLoadMore"
        />
      </div>
      <p
        v-if="!myEvents?.next && !searchValue && !isPending"
        class="text-center text-xs text-brand-300 mt-3"
      >
        End of the List
      </p>
    </section>

    <!-- Delete Event Modal -->
    <DeleteEventModal
      v-model="showDelete"
      :popup-event="activeEvent"
      @refresh="
        () => {
          page = 0;
          allPaginatedEvents = [];
          refetch();
        }
      "
    />
  </div>
</template>
