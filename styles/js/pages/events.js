/* ==================================================================== */
/* Import Charadex
======================================================================= */
import { charadex } from '../charadex.js';


/* ==================================================================== */
/* Load
======================================================================= */
document.addEventListener("DOMContentLoaded", async () => {
  
  let dex = await charadex.initialize.page(
    null,
    charadex.page.events,
    null,
    async (listData) => {

      console.log("LIST DATA:", listData); 
      if (listData.type == 'profile') {
        // we are viewing the content of the event chapter

        let chapter = listData.profileArray[0];

        // Posts
        if (charadex.tools.checkArray(chapter.posts)) {
          let posts = await charadex.initialize.page(
            chapter.posts,
            charadex.page.events.relatedData['posts'],
          );
          console.log('Initialized event posts!');
        }
      }
    });

    charadex.tools.loadPage('.softload', 100);
});
