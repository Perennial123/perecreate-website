// There are folders of image files
// Each folder contains image files that are conventionally
// organized with the same name but different number designation

// create id and classes array
const id = ['character-images', 'background-images', 'fanart-images', 'practice-images'];
const classes = ['character', 'background', 'fanart', 'practice'];

// for every image file detected in the art folder, call the createImageGallery function
for (let i = 0; i < artDirectory.length; i++) {
    createImageGallery(artDirectory[i], i, id[i]);
}
function createImageGallery(curr_dir, index, curr_id) {
    // create a div element that includes all image files under one same genre
    // assign that div with an id value
    // for every image file, first create a div element with a class of their genre
    // then create an image element with its src and alt
    // for src, you need the path of each art piece, and their alt text
    // then append the mentioned div element with image element
    // return nothing
    let category_div = document.getElementById(curr_id);
    for (let i = 0; i < curr_dir.length; i++) {
        let image = document.createElement('img');
        image.src = paths[index] + '/' + curr_dir[i];
        image.alt = curr_dir[i].slice(0, -4);
        let div = document.createElement('div');
        div.classList.add(classes[index]);
        category_div.appendChild(div);
        div.appendChild(image);
    }
}