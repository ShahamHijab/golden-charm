// asks Cloudinary for a resized, compressed version in the best format the browser supports
export const img = (url, w) => url?.includes("res.cloudinary.com") ? url.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${w}/`) : url;
