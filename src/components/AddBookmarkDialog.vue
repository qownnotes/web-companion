<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card>
      <q-card-section>
        <div class="text-h6">{{ getLocale("NewBookmark") }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="row">
          <div class="col q-pa-md q-gutter-sm">
            <q-input
              tabindex="1"
              clearable
              @keyup.enter="saveFromInput"
              v-model="editedBookmark.name"
              autofocus
              :label="getLocale('LinkName')"
            >
              <template v-slot:prepend>
                <q-icon name="bookmark" />
              </template>
            </q-input>
          </div>
          <div class="col q-pa-md q-gutter-sm">
            <q-input
              tabindex="3"
              clearable
              @keyup.enter="saveFromInput"
              v-model="editedBookmark.description"
              :label="getLocale('Description')"
            >
              <template v-slot:prepend>
                <q-icon name="description" />
              </template>
            </q-input>
          </div>
        </div>
        <div class="row">
          <div class="col q-pa-md q-gutter-sm">
            <q-input
              tabindex="2"
              clearable
              type="url"
              @keyup.enter="saveFromInput"
              v-model="editedBookmark.url"
              :label="getLocale('URL')"
            >
              <template v-slot:prepend>
                <q-icon name="http" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>

      <div aria-live="polite">
        <q-card-section v-if="similarBookmarks.length" class="q-pt-none">
          <q-banner dense rounded class="bg-amber-2 text-dark">
            <template #avatar>
              <q-icon name="warning" />
            </template>
            <div>{{ getLocale("SimilarBookmarksWarning") }}</div>
            <ul class="similar-bookmarks q-mb-none q-pl-md">
              <li v-for="(match, index) in similarBookmarks" :key="index">
                <strong v-if="match.name">{{ match.name }} — </strong>
                {{ match.url }}
              </li>
            </ul>
          </q-banner>
        </q-card-section>
      </div>

      <q-card-actions align="right">
        <q-btn
          flat
          :label="getLocale('Cancel')"
          tabindex="5"
          v-close-popup
          @click="$emit('cancel')"
        />
        <q-btn
          flat
          :label="
            getLocale(similarBookmarks.length ? 'SaveBookmarkAnyway' : 'Ok')
          "
          :disable="loadingBookmarks"
          color="primary"
          tabindex="4"
          @click="storeBookmark"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script>
import { findSimilarBookmarks } from "src/helpers/bookmarkSimilarity";
import { getLocale } from "src/helpers/utils";
import { computed, defineComponent, reactive } from "vue";
import { QWebSocket } from "src/services/qwebsocket";

export default defineComponent({
  name: "AddBookmarkDialog",
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    bookmark: {
      type: Object,
      default: () => ({ name: "", description: "", url: "" }),
      required: true,
    },
    bookmarks: {
      type: Array,
      required: true,
    },
    loadingBookmarks: {
      type: Boolean,
      default: false,
    },
    webSocket: {
      type: QWebSocket,
      required: true,
    },
  },
  emits: ["update:modelValue", "cancel", "bookmarkStored"],
  setup(props, { emit }) {
    const editedBookmark = reactive(props.bookmark);
    const similarBookmarks = computed(() =>
      props.modelValue
        ? findSimilarBookmarks(editedBookmark, props.bookmarks)
        : [],
    );

    const storeBookmark = () => {
      if (props.loadingBookmarks) {
        return;
      }

      const data = { type: "newBookmarks", data: [editedBookmark] };

      props.webSocket.send(data, function () {
        console.log("Stored bookmark:" + data);
        emit("bookmarkStored");
      });
    };

    const saveFromInput = () => {
      if (similarBookmarks.value.length === 0) {
        storeBookmark();
      }
    };

    return {
      editedBookmark,
      similarBookmarks,
      storeBookmark,
      saveFromInput,
      getLocale,
    };
  },
});
</script>

<style scoped>
.similar-bookmarks {
  max-height: 8rem;
  overflow: auto;
  overflow-wrap: anywhere;
}
</style>
