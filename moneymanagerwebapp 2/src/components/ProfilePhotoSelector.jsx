import {useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {Trash, Upload, User} from "lucide-react";

const ProfilePhotoSelector = ({image, setImage, existingImageUrl = null}) => {
    const inputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    // When the parent clears the selection (e.g. after a successful save), drop the local preview
    useEffect(() => {
        if (!image) {
            setPreviewUrl(null);
        }
    }, [image]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);

            const preview = URL.createObjectURL(file);
            setPreviewUrl(preview);
        }
    }

    const handleRemoveImage = (e) => {
        e.preventDefault();
        setImage(null);
        setPreviewUrl(null);
    }

    const onChooseFile = (e) => {
        e.preventDefault();
        inputRef.current?.click();
    }

    // Prefer a freshly-picked file preview, otherwise fall back to the saved image
    const displayUrl = previewUrl || existingImageUrl;

    return (
        <div className="flex justify-center mb-6">
            <input type="file"
                accept="image/*"
                ref={inputRef}
                onChange={handleImageChange}
                className="hidden"
            />

            {!displayUrl ? (
                <div className="w-20 h-20 flex items-center justify-center bg-purple-100 rounded-full relative">
                    <User className="text-purple-500" size={35} />

                    <button
                        onClick={onChooseFile}
                        className="w-8 h-8 flex items-center justify-center bg-primary text-white rounded-full absolute -bottom-1 -right-1">
                        <Upload size={15} className="text-purple-500" />
                    </button>
                </div>
            ): (
                <div className="relative">
                    <img src={displayUrl} alt="profile photo" className="w-20 h-20 rounded-full object-cover" />
                    {previewUrl ? (
                        <button
                            onClick={handleRemoveImage}
                            className="w-8 h-8 flex items-center justify-center bg-red-800 text-white rounded-full absolute -bottom-1 -right-1">
                            <Trash size={15}/>
                        </button>
                    ) : (
                        <button
                            onClick={onChooseFile}
                            className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 shadow text-white rounded-full absolute -bottom-1 -right-1">
                            <Upload size={15} className="text-purple-500" />
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}

ProfilePhotoSelector.propTypes = {
    image: PropTypes.object,
    setImage: PropTypes.func.isRequired,
    existingImageUrl: PropTypes.string,
};

export default ProfilePhotoSelector;