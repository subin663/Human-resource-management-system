using System.ComponentModel;
using TSFramework.Libs.Processors;

namespace TSFramework.Libs.Attributes
{
    public class CustomDisplayNameAttribute : DisplayNameAttribute
    {
        private readonly string _resourceName;

        public CustomDisplayNameAttribute(string resourceName)
        {
            _resourceName = resourceName;
        }

        public override string DisplayName
        {
            get
            {
                var msg = AppProcessor.Messagor.GetMessage(_resourceName);
                return string.IsNullOrEmpty(msg) ? _resourceName : msg;
            }
        }
    }
}